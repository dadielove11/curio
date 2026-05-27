import type { FileAttachment } from './schema'

const MAX_FILE_SIZE = 500 * 1024

type EntryInput = {
  title: string | null
  content: string
  notes: string | null
  tags: string[]
  image: string | null
  files: FileAttachment[]
  pinned: boolean
  transit: boolean
  kind: string
}

type ParseResult<T> =
  | { ok: true; value: T }
  | { ok: false; error: string }

const ALLOWED_PATCH_FIELDS = ['title', 'content', 'notes', 'tags', 'image', 'files', 'pinned', 'transit', 'kind'] as const

const VALID_KINDS = ['text', 'quote', 'link', 'image', 'code', 'ref'] as const

function kindValue(value: unknown): ParseResult<string> {
  if (value == null) return { ok: true, value: 'text' }
  if (!VALID_KINDS.includes(value as typeof VALID_KINDS[number]))
    return { ok: false, error: `kind must be one of: ${VALID_KINDS.join(', ')}` }
  return { ok: true, value: value as string }
}

function nullableString(value: unknown, field: string): ParseResult<string | null> {
  if (value == null) return { ok: true, value: null }
  if (typeof value !== 'string') return { ok: false, error: `${field} must be a string` }
  const trimmed = value.trim()
  return { ok: true, value: trimmed || null }
}

function stringValue(value: unknown, field: string, fallback = ''): ParseResult<string> {
  if (value == null) return { ok: true, value: fallback }
  if (typeof value !== 'string') return { ok: false, error: `${field} must be a string` }
  return { ok: true, value }
}

function booleanValue(value: unknown, field: string, fallback = false): ParseResult<boolean> {
  if (value == null) return { ok: true, value: fallback }
  if (typeof value !== 'boolean') return { ok: false, error: `${field} must be a boolean` }
  return { ok: true, value }
}

function stringArray(value: unknown, field: string): ParseResult<string[]> {
  if (value == null) return { ok: true, value: [] }
  if (!Array.isArray(value) || value.some(item => typeof item !== 'string')) {
    return { ok: false, error: `${field} must be an array of strings` }
  }
  const items = [...new Set(value.map(item => item.trim()).filter(Boolean))]
  if (items.length > 20) return { ok: false, error: 'tags cannot exceed 20' }
  if (items.some(t => t.length > 50)) return { ok: false, error: 'tag too long (max 50 chars)' }
  return { ok: true, value: items }
}

function filePayloadSize(data: string | undefined, fallback: number) {
  if (!data) return fallback
  const base64 = data.includes(',') ? data.slice(data.indexOf(',') + 1) : data
  const padding = base64.endsWith('==') ? 2 : base64.endsWith('=') ? 1 : 0
  return Math.ceil((base64.length * 3) / 4) - padding
}

function filesArray(value: unknown): ParseResult<FileAttachment[]> {
  if (value == null) return { ok: true, value: [] }
  if (!Array.isArray(value)) return { ok: false, error: 'files must be an array' }

  const files: FileAttachment[] = []
  for (const file of value) {
    if (!file || typeof file !== 'object') return { ok: false, error: 'files must contain objects' }
    const candidate = file as Record<string, unknown>
    if (
      typeof candidate.id !== 'string' ||
      typeof candidate.name !== 'string' ||
      typeof candidate.type !== 'string' ||
      typeof candidate.size !== 'number' ||
      typeof candidate.data !== 'string'
    ) {
      return { ok: false, error: 'files contain invalid attachment metadata' }
    }

    const actualSize = filePayloadSize(candidate.data, candidate.size)
    if (actualSize > MAX_FILE_SIZE) {
      return { ok: false, error: `文件 ${candidate.name} 超过 500 KB 限制` }
    }

    files.push({
      id: candidate.id,
      name: candidate.name,
      type: candidate.type,
      size: candidate.size,
      data: candidate.data,
    })
  }

  return { ok: true, value: files }
}

export function parseCreateEntryInput(body: unknown): ParseResult<EntryInput> {
  if (!body || typeof body !== 'object') return { ok: false, error: 'body must be an object' }
  const data = body as Record<string, unknown>

  const title = nullableString(data.title, 'title')
  if (!title.ok) return title
  const content = stringValue(data.content, 'content')
  if (!content.ok) return content
  const notes = nullableString(data.notes, 'notes')
  if (!notes.ok) return notes
  const tags = stringArray(data.tags, 'tags')
  if (!tags.ok) return tags
  const image = nullableString(data.image, 'image')
  if (!image.ok) return image
  if (image.value && image.value.length > 700_000)
    return { ok: false, error: 'image too large (max ~512 KB)' }
  const files = filesArray(data.files)
  if (!files.ok) return files
  const pinned = booleanValue(data.pinned, 'pinned')
  if (!pinned.ok) return pinned
  const transit = booleanValue(data.transit, 'transit')
  if (!transit.ok) return transit
  const kind = kindValue(data.kind)
  if (!kind.ok) return kind

  return {
    ok: true,
    value: {
      title: title.value,
      content: content.value,
      notes: notes.value,
      tags: tags.value,
      image: image.value,
      files: files.value,
      pinned: pinned.value,
      transit: transit.value,
      kind: kind.value,
    },
  }
}

export function parsePatchEntryInput(body: unknown): ParseResult<Partial<EntryInput>> {
  if (!body || typeof body !== 'object') return { ok: false, error: 'body must be an object' }
  const data = body as Record<string, unknown>
  const patch: Partial<EntryInput> = {}

  for (const field of ALLOWED_PATCH_FIELDS) {
    if (!(field in data)) continue

    if (field === 'title' || field === 'notes' || field === 'image') {
      const parsed = nullableString(data[field], field)
      if (!parsed.ok) return parsed
      patch[field] = parsed.value
    } else if (field === 'content') {
      const parsed = stringValue(data[field], field)
      if (!parsed.ok) return parsed
      patch.content = parsed.value
    } else if (field === 'tags') {
      const parsed = stringArray(data[field], field)
      if (!parsed.ok) return parsed
      patch.tags = parsed.value
    } else if (field === 'files') {
      const parsed = filesArray(data[field])
      if (!parsed.ok) return parsed
      patch.files = parsed.value
    } else if (field === 'kind') {
      const parsed = kindValue(data[field])
      if (!parsed.ok) return parsed
      patch.kind = parsed.value
    } else {
      const parsed = booleanValue(data[field], field)
      if (!parsed.ok) return parsed
      patch[field] = parsed.value
    }
  }

  return { ok: true, value: patch }
}
