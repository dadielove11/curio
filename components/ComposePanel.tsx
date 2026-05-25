'use client'
import { useState, useEffect, useRef } from 'react'
import { nanoid } from 'nanoid'
import type { Entry, FileAttachment } from '@/lib/schema'

type SaveData = Omit<Entry, 'id' | 'userId' | 'createdAt' | 'updatedAt'>

type Props = {
  open: boolean
  editingEntry: Entry | null
  presets: string[]
  onSave: (data: SaveData) => Promise<void>
  onClose: () => void
}

const EMPTY: SaveData = {
  title: null, content: '', notes: null, tags: [],
  image: null, files: [], pinned: false, transit: false, expiresAt: null,
}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((res, rej) => {
    const r = new FileReader()
    r.onload = () => res(r.result as string)
    r.onerror = rej
    r.readAsDataURL(file)
  })
}

async function compressImage(dataUrl: string): Promise<string> {
  return new Promise(res => {
    const img = new Image()
    img.onload = () => {
      const MAX = 900
      let { width, height } = img
      if (width > MAX || height > MAX) {
        const s = MAX / Math.max(width, height)
        width = Math.round(width * s)
        height = Math.round(height * s)
      }
      const c = document.createElement('canvas')
      c.width = width; c.height = height
      c.getContext('2d')!.drawImage(img, 0, 0, width, height)
      res(c.toDataURL('image/jpeg', 0.72))
    }
    img.src = dataUrl
  })
}

export function ComposePanel({ open, editingEntry, presets, onSave, onClose }: Props) {
  const [form, setForm] = useState<SaveData>(EMPTY)
  const [tagInput, setTagInput] = useState('')
  const [saving, setSaving] = useState(false)
  const contentRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (!open) return
    if (editingEntry) {
      setForm({
        title: editingEntry.title,
        content: editingEntry.content,
        notes: editingEntry.notes,
        tags: editingEntry.tags,
        image: editingEntry.image,
        files: editingEntry.files,
        pinned: editingEntry.pinned,
        transit: editingEntry.transit,
        expiresAt: editingEntry.expiresAt ?? null,
      })
    } else {
      setForm(EMPTY)
    }
    setTimeout(() => contentRef.current?.focus(), 50)
  }, [open, editingEntry])

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape' && open) onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onClose])

  function addTag(raw: string) {
    const t = raw.trim()
    if (t && !form.tags.includes(t)) setForm(f => ({ ...f, tags: [...f.tags, t] }))
    setTagInput('')
  }

  async function handleImagePaste(e: React.ClipboardEvent) {
    const file = e.clipboardData.files[0]
    if (!file?.type.startsWith('image/')) return
    e.preventDefault()
    const compressed = await compressImage(await readAsDataUrl(file))
    setForm(f => ({ ...f, image: compressed }))
  }

  async function handleFileAdd(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 500 * 1024) { alert('文件不能超过 500 KB'); return }
    const data = await readAsDataUrl(file)
    const att: FileAttachment = { id: nanoid(), name: file.name, type: file.type, size: file.size, data }
    setForm(f => ({ ...f, files: [...f.files, att] }))
    e.target.value = ''
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.content.trim() && !form.title) return
    setSaving(true)
    try {
      await onSave({
        ...form,
        expiresAt: form.transit ? Date.now() + 7 * 24 * 60 * 60 * 1000 : null,
      })
      onClose()
    } finally {
      setSaving(false)
    }
  }

  if (!open) return null

  return (
    <div className="compose-overlay" onClick={onClose}>
      <div className="compose-panel" onClick={e => e.stopPropagation()}>
        <div className="compose-header">
          <span>{editingEntry ? '编辑收藏' : '新增收藏'}</span>
          <button onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit} className="compose-form">
          <div className="form-group">
            <label>标题（可选）</label>
            <input
              value={form.title ?? ''}
              onChange={e => setForm(f => ({ ...f, title: e.target.value || null }))}
              placeholder="简短描述，方便查找"
            />
          </div>
          <div className="form-group">
            <label>内容</label>
            <textarea
              ref={contentRef}
              value={form.content}
              onChange={e => setForm(f => ({ ...f, content: e.target.value }))}
              onPaste={handleImagePaste}
              placeholder="粘贴文本、指令、链接等…"
              rows={6}
            />
          </div>
          <div className="form-group">
            <label>备注（可选）</label>
            <textarea
              value={form.notes ?? ''}
              onChange={e => setForm(f => ({ ...f, notes: e.target.value || null }))}
              placeholder="使用要求、注意事项、补充说明等…"
              rows={2}
            />
          </div>
          <div className="form-group">
            <label>标签</label>
            <div className="tag-editor">
              {form.tags.map(t => (
                <span key={t} className="tag-chip selected">
                  {t}
                  <button
                    type="button"
                    onClick={() => setForm(f => ({ ...f, tags: f.tags.filter(x => x !== t) }))}
                  >✕</button>
                </span>
              ))}
              <input
                value={tagInput}
                onChange={e => setTagInput(e.target.value)}
                onKeyDown={e => {
                  if ((e.key === 'Enter' || e.key === ',') && tagInput.trim()) {
                    e.preventDefault()
                    addTag(tagInput)
                  }
                }}
                placeholder="输入标签后按回车"
              />
            </div>
            <div className="tag-presets">
              {presets.filter(p => !form.tags.includes(p)).map(p => (
                <span key={p} className="tag-chip" onClick={() => addTag(p)}>{p}</span>
              ))}
            </div>
          </div>
          <div className="form-group">
            <label>附件（可选，单文件 ≤ 500 KB）</label>
            <input type="file" onChange={handleFileAdd} />
            {form.files.map(f => (
              <div key={f.id} style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
                <span className="file-chip">📎 {f.name}</span>
                <button
                  type="button"
                  onClick={() => setForm(fr => ({ ...fr, files: fr.files.filter(x => x.id !== f.id) }))}
                >✕</button>
              </div>
            ))}
          </div>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--ink-2)' }}>
            <input
              type="checkbox"
              checked={form.transit}
              onChange={e => setForm(f => ({ ...f, transit: e.target.checked }))}
            />
            暂存到中转站（7天后自动删除）
          </label>
          <div className="compose-actions">
            <button type="button" onClick={onClose}>取消</button>
            <button type="submit" className="btn-primary" disabled={saving} style={{ width: 'auto' }}>
              {saving ? '保存中…' : '保存'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
