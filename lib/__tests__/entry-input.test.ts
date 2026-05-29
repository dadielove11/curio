import { describe, expect, it } from 'vitest'
import { parseCreateEntryInput, parsePatchEntryInput } from '../entry-input'

describe('entry input validation', () => {
  it('normalizes a valid create payload', () => {
    const parsed = parseCreateEntryInput({
      title: '',
      content: 'Useful note',
      tags: ['AI', 'tools'],
      files: [],
      pinned: true,
      transit: false,
    })

    expect(parsed.ok).toBe(true)
    if (parsed.ok) {
      expect(parsed.value.title).toBeNull()
      expect(parsed.value.content).toBe('Useful note')
      expect(parsed.value.tags).toEqual(['AI', 'tools'])
    }
  })

  it('rejects invalid tags instead of accepting dirty data', () => {
    const parsed = parseCreateEntryInput({ content: 'x', tags: ['ok', 123] })

    expect(parsed).toEqual({ ok: false, error: 'tags must be an array of strings' })
  })

  it('rejects oversized base64 file payloads', () => {
    const parsed = parseCreateEntryInput({
      content: 'x',
      files: [{
        id: 'f1',
        name: 'large.txt',
        type: 'text/plain',
        size: 1,
        data: `data:text/plain;base64,${'a'.repeat(700_000)}`,
      }],
    })

    expect(parsed).toEqual({ ok: false, error: '文件 large.txt 超过 500 KB 限制' })
  })

  it('keeps patch payloads to allowed validated fields', () => {
    const parsed = parsePatchEntryInput({
      content: 'updated',
      userId: 'attacker',
      createdAt: 1,
      pinned: false,
    })

    expect(parsed).toEqual({ ok: true, value: { content: 'updated', pinned: false } })
  })
})
