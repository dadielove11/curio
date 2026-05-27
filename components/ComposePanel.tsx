'use client'
import { useState, useEffect, useRef } from 'react'
import { nanoid } from 'nanoid'
import type { Entry, FileAttachment } from '@/lib/schema'
import { bPalette, gold, goldDeep, bFonts } from '@/lib/bpDesign'

type SaveData = Omit<Entry, 'id' | 'userId' | 'createdAt' | 'updatedAt'>

type Props = {
  open: boolean
  editingEntry: Entry | null
  totalEntries: number
  presets: string[]
  onSave: (data: SaveData) => Promise<void>
  onClose: () => void
}

const EMPTY: SaveData = {
  title: null, content: '', notes: null, tags: [],
  image: null, files: [], pinned: false, transit: false, expiresAt: null, kind: 'text',
}

const KINDS = ['文字', '摘抄', '链接', '图像', '代码', '引文'] as const
const KIND_MAP: Record<string, string> = {
  '文字': 'text', '摘抄': 'quote', '链接': 'link',
  '图像': 'image', '代码': 'code', '引文': 'ref',
}
const KIND_LABEL_MAP: Record<string, string> = Object.fromEntries(
  Object.entries(KIND_MAP).map(([k, v]) => [v, k])
)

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

function toRoman(n: number): string {
  const vals = [1000,900,500,400,100,90,50,40,10,9,5,4,1]
  const syms = ['M','CM','D','CD','C','XC','L','XL','X','IX','V','IV','I']
  let r = ''
  for (let i = 0; i < vals.length; i++) { while (n >= vals[i]) { r += syms[i]; n -= vals[i] } }
  return r
}

function toChineseDigits(n: number): string {
  const d = ['零','一','二','三','四','五','六','七','八','九']
  return String(n).split('').map(c => d[+c]).join(' ')
}

function isFormDirty(form: SaveData) {
  return form.content !== '' || form.title !== null || form.image !== null || form.notes !== null
}

export function ComposePanel({ open, editingEntry, totalEntries, presets, onSave, onClose }: Props) {
  const [form, setForm] = useState<SaveData>(EMPTY)
  const [kindLabel, setKindLabel] = useState<string>('文字')
  const [pendingKind, setPendingKind] = useState<string | null>(null)
  const [tagInput, setTagInput] = useState('')
  const [saving, setSaving] = useState(false)
  const titleRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!open) return
    const timer = window.setTimeout(() => {
      if (editingEntry) {
        const kl = KIND_LABEL_MAP[editingEntry.kind ?? 'text'] ?? '文字'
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
          kind: editingEntry.kind ?? 'text',
        })
        setKindLabel(kl)
      } else {
        setForm(EMPTY)
        setKindLabel('文字')
        setPendingKind(null)
      }
      titleRef.current?.focus()
    }, 50)
    return () => window.clearTimeout(timer)
  }, [open, editingEntry])

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape' && open) onClose()
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && open) handleSubmit()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, onClose, form])

  function switchKind(label: string) {
    if (label === kindLabel) return
    if (isFormDirty(form)) {
      setPendingKind(label)
    } else {
      applyKindSwitch(label)
    }
  }

  function applyKindSwitch(label: string) {
    const kind = KIND_MAP[label] ?? 'text'
    setKindLabel(label)
    setPendingKind(null)
    setForm(f => ({ ...EMPTY, tags: f.tags, kind }))
  }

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

  async function handleSubmit() {
    if (!form.content.trim() && !form.title && !form.image) return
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

  const fieldLabelStyle: React.CSSProperties = {
    fontFamily: bFonts.mono, fontSize: 9, color: bPalette.inkMute,
    letterSpacing: '0.32em', marginBottom: 8,
  }

  const now = new Date()
  const hh = String(now.getHours()).padStart(2, '0')
  const mm = String(now.getMinutes()).padStart(2, '0')
  const dateStr = `${toRoman(now.getFullYear())} · ${toRoman(now.getMonth() + 1)} · ${toRoman(now.getDate())} · ${hh}:${mm}`
  const nextNo = toChineseDigits(totalEntries + 1)

  const kind = form.kind

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, background: 'rgba(34,29,18,0.42)',
        backdropFilter: 'blur(10px)', zIndex: 50,
        animation: 'bpFadeIn .25s ease-out',
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          position: 'absolute', top: 0, right: 0, bottom: 0,
          width: 'min(560px, 100%)', background: bPalette.mat,
          boxShadow: '-30px 0 80px -10px rgba(34,29,18,0.5)',
          display: 'flex', flexDirection: 'column',
          animation: 'bpSlideInRight .35s cubic-bezier(.2,.7,.3,1)',
        }}
      >
        {/* header */}
        <header style={{
          padding: '32px 40px 24px',
          borderBottom: `1px solid ${bPalette.rule}`,
          display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
          position: 'relative',
        }}>
          <span style={{ position: 'absolute', top: 8, left: 8, width: 12, height: 12, borderLeft: `1px solid ${gold}`, borderTop: `1px solid ${gold}` }} />
          <span style={{ position: 'absolute', top: 8, right: 8, width: 12, height: 12, borderRight: `1px solid ${gold}`, borderTop: `1px solid ${gold}` }} />
          <div>
            <div style={{ fontFamily: bFonts.mono, fontSize: 9, color: goldDeep, letterSpacing: '0.36em', marginBottom: 8 }}>
              {editingEntry ? '编 辑 · 藏 品' : `入 档 · 第 ${nextNo} 件`}
            </div>
            <h2 style={{ margin: 0, fontFamily: bFonts.display, fontSize: 26, color: bPalette.ink, fontWeight: 500, letterSpacing: '0.04em' }}>
              {editingEntry ? '修 改 收 藏' : '装 裱 新 一 件'}
            </h2>
            <div style={{ fontFamily: bFonts.latin, fontStyle: 'italic', fontSize: 13, color: bPalette.inkMute, marginTop: 4 }}>
              {dateStr}
            </div>
          </div>
          <button onClick={onClose} style={{ background: 'transparent', border: 'none', fontFamily: bFonts.latin, fontSize: 22, color: bPalette.inkMute, cursor: 'pointer' }}>✕</button>
        </header>

        {/* kind tabs */}
        <div style={{ padding: '18px 40px 0', borderBottom: pendingKind ? 'none' : `1px solid ${bPalette.rule}`, display: 'flex', gap: 0 }}>
          {KINDS.map(t => (
            <span key={t} onClick={() => switchKind(t)} style={{
              flex: 1, textAlign: 'center', padding: '6px 0',
              fontFamily: bFonts.display, fontSize: 12,
              color: kindLabel === t ? bPalette.ink : bPalette.inkMid,
              letterSpacing: '0.12em',
              borderBottom: kindLabel === t ? `2px solid ${gold}` : '2px solid transparent',
              cursor: 'pointer', transition: 'color .15s',
            }}>{t}</span>
          ))}
        </div>

        {/* kind-switch confirm strip */}
        {pendingKind && (
          <div style={{
            padding: '8px 40px', background: bPalette.paperLo,
            borderBottom: `1px solid ${bPalette.rule}`,
            display: 'flex', alignItems: 'center', gap: 20,
            fontFamily: bFonts.mono, fontSize: 9, letterSpacing: '0.22em',
          }}>
            <span style={{ color: bPalette.inkMid }}>切换将清空当前内容</span>
            <span onClick={() => applyKindSwitch(pendingKind)} style={{ color: '#c0392b', cursor: 'pointer' }}>确认切换</span>
            <span onClick={() => setPendingKind(null)} style={{ color: bPalette.inkMute, cursor: 'pointer' }}>取消</span>
          </div>
        )}

        {/* body */}
        <div style={{ flex: 1, padding: '28px 40px', overflow: 'auto' }}>

          {/* ── 标题：除了链接和图像之外都显示 ── */}
          {kind !== 'image' && kind !== 'link' && (
            <div style={{ marginBottom: 24 }}>
              <div style={fieldLabelStyle}>{kind === 'code' ? '文件名 / 描述' : '标 题'}</div>
              <input
                ref={titleRef}
                value={form.title ?? ''}
                onChange={e => setForm(f => ({ ...f, title: e.target.value || null }))}
                placeholder={kind === 'code' ? 'utils.ts · 可选' : '一句话足以…'}
                style={{
                  width: '100%', border: 'none', background: 'transparent',
                  borderBottom: `1px solid ${bPalette.ruleStrong}`,
                  fontFamily: bFonts.display, fontSize: 22, color: bPalette.ink, fontWeight: 500,
                  letterSpacing: '0.04em', padding: '6px 0', outline: 'none',
                }}
              />
            </div>
          )}

          {/* ── 文字：普通正文 ── */}
          {kind === 'text' && (
            <div style={{ marginBottom: 24 }}>
              <div style={fieldLabelStyle}>正 文</div>
              <textarea
                value={form.content}
                onChange={e => setForm(f => ({ ...f, content: e.target.value }))}
                onPaste={handleImagePaste}
                placeholder="粘贴文本、记录想法…"
                style={{
                  width: '100%', minHeight: 160, padding: 16,
                  background: bPalette.paper, border: `1px solid ${bPalette.rule}`,
                  fontFamily: bFonts.display, fontSize: 14, lineHeight: 1.9,
                  color: bPalette.ink, letterSpacing: '0.02em', outline: 'none', resize: 'vertical',
                }}
              />
            </div>
          )}

          {/* ── 摘抄：金色左边线斜体 ── */}
          {kind === 'quote' && (
            <div style={{ marginBottom: 24 }}>
              <div style={fieldLabelStyle}>引 文</div>
              <textarea
                value={form.content}
                onChange={e => setForm(f => ({ ...f, content: e.target.value }))}
                placeholder="摘录原文…"
                style={{
                  width: '100%', minHeight: 140, padding: '16px 20px',
                  background: bPalette.paper,
                  borderLeft: `3px solid ${gold}`,
                  borderTop: 'none', borderRight: 'none', borderBottom: 'none',
                  fontFamily: bFonts.display, fontStyle: 'italic', fontSize: 16, lineHeight: 2,
                  color: bPalette.inkMid, letterSpacing: '0.02em', outline: 'none', resize: 'vertical',
                }}
              />
            </div>
          )}

          {/* ── 引文：灰色左边线 ── */}
          {kind === 'ref' && (
            <div style={{ marginBottom: 24 }}>
              <div style={fieldLabelStyle}>引 文</div>
              <textarea
                value={form.content}
                onChange={e => setForm(f => ({ ...f, content: e.target.value }))}
                placeholder="引用段落…"
                style={{
                  width: '100%', minHeight: 140, padding: '16px 20px',
                  background: bPalette.paper,
                  borderLeft: `3px solid ${bPalette.inkMute}`,
                  borderTop: 'none', borderRight: 'none', borderBottom: 'none',
                  fontFamily: bFonts.latin, fontStyle: 'italic', fontSize: 16, lineHeight: 2,
                  color: bPalette.inkMid, outline: 'none', resize: 'vertical',
                }}
              />
            </div>
          )}

          {/* ── 链接：URL + 抓取标题 ── */}
          {kind === 'link' && (
            <>
              <div style={{ marginBottom: 16 }}>
                <div style={fieldLabelStyle}>链 接</div>
                <input
                  ref={titleRef}
                  value={form.content}
                  onChange={e => setForm(f => ({ ...f, content: e.target.value }))}
                  placeholder="https://…"
                  style={{
                    width: '100%', border: 'none', background: 'transparent',
                    borderBottom: `1px solid ${bPalette.ruleStrong}`,
                    fontFamily: bFonts.mono, fontSize: 15, color: bPalette.ink,
                    padding: '6px 0', outline: 'none', letterSpacing: '0.02em',
                  }}
                />
              </div>
              <div style={{ marginBottom: 24 }}>
                <div style={fieldLabelStyle}>标 题</div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <input
                    value={form.title ?? ''}
                    onChange={e => setForm(f => ({ ...f, title: e.target.value || null }))}
                    placeholder="页面标题（可选或自动抓取）…"
                    style={{
                      flex: 1, border: 'none', background: 'transparent',
                      borderBottom: `1px solid ${bPalette.rule}`,
                      fontFamily: bFonts.display, fontSize: 15, color: bPalette.ink,
                      padding: '6px 0', outline: 'none',
                    }}
                  />
                  <span
                    onClick={async () => {
                      const url = form.content.trim()
                      if (!url) return
                      try {
                        const r = await fetch(`https://allorigins.win/get?disableCache=true&url=${encodeURIComponent(url)}`)
                        const json = await r.json()
                        const m = json.contents?.match(/<title[^>]*>([^<]+)<\/title>/i)
                        if (m?.[1]) setForm(f => ({ ...f, title: m[1].trim() }))
                      } catch { /* ignore */ }
                    }}
                    style={{
                      fontFamily: bFonts.mono, fontSize: 9, color: goldDeep,
                      letterSpacing: '0.22em', cursor: 'pointer', whiteSpace: 'nowrap',
                      padding: '4px 10px', border: `1px solid ${bPalette.rule}`, flexShrink: 0,
                    }}
                  >抓取标题</span>
                </div>
              </div>
            </>
          )}

          {/* ── 图像：拖拽/点击/粘贴上传区 ── */}
          {kind === 'image' && (
            <div style={{ marginBottom: 24 }}>
              <div style={fieldLabelStyle}>图 像</div>
              {form.image ? (
                <div>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={form.image} alt="" style={{ width: '100%', maxHeight: 280, objectFit: 'cover', display: 'block', border: `1px solid ${bPalette.rule}` }} />
                  <span
                    onClick={() => setForm(f => ({ ...f, image: null }))}
                    style={{ fontFamily: bFonts.mono, fontSize: 9, color: bPalette.inkMute, letterSpacing: '0.22em', cursor: 'pointer', display: 'block', marginTop: 8 }}
                  >移除图片</span>
                </div>
              ) : (
                <label
                  onDragOver={e => e.preventDefault()}
                  onDrop={async e => {
                    e.preventDefault()
                    const file = e.dataTransfer.files[0]
                    if (!file?.type.startsWith('image/')) return
                    const compressed = await compressImage(await readAsDataUrl(file))
                    setForm(f => ({ ...f, image: compressed }))
                  }}
                  style={{
                    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                    minHeight: 180, border: `2px dashed ${bPalette.rule}`,
                    background: bPalette.paper, cursor: 'pointer', gap: 8,
                  }}
                >
                  <span style={{ fontFamily: bFonts.mono, fontSize: 9, color: bPalette.inkMute, letterSpacing: '0.28em' }}>拖拽 · 点击 · Ctrl+V</span>
                  <input type="file" accept="image/*" style={{ display: 'none' }} onChange={async e => {
                    const file = e.target.files?.[0]
                    if (!file) return
                    const compressed = await compressImage(await readAsDataUrl(file))
                    setForm(f => ({ ...f, image: compressed }))
                    e.target.value = ''
                  }} />
                </label>
              )}
              <div style={{ marginTop: 16 }}>
                <div style={fieldLabelStyle}>说 明（可选）</div>
                <input
                  value={form.title ?? ''}
                  onChange={e => setForm(f => ({ ...f, title: e.target.value || null }))}
                  placeholder="图片说明…"
                  style={{
                    width: '100%', border: 'none', background: 'transparent',
                    borderBottom: `1px solid ${bPalette.rule}`,
                    fontFamily: bFonts.display, fontSize: 15, color: bPalette.ink,
                    padding: '6px 0', outline: 'none',
                  }}
                />
              </div>
            </div>
          )}

          {/* ── 代码：语言 + 暗色编辑器 ── */}
          {kind === 'code' && (
            <>
              <div style={{ marginBottom: 12 }}>
                <div style={fieldLabelStyle}>语 言</div>
                <input
                  value={form.notes ?? ''}
                  onChange={e => setForm(f => ({ ...f, notes: e.target.value || null }))}
                  placeholder="TypeScript · Python · SQL…"
                  style={{
                    width: 220, border: 'none', background: 'transparent',
                    borderBottom: `1px solid ${bPalette.rule}`,
                    fontFamily: bFonts.mono, fontSize: 12, color: goldDeep,
                    letterSpacing: '0.12em', padding: '4px 0', outline: 'none',
                  }}
                />
              </div>
              <div style={{ marginBottom: 24 }}>
                <div style={fieldLabelStyle}>代 码</div>
                <textarea
                  value={form.content}
                  onChange={e => setForm(f => ({ ...f, content: e.target.value }))}
                  placeholder="// paste code here"
                  spellCheck={false}
                  style={{
                    width: '100%', minHeight: 220, padding: 16,
                    background: bPalette.ink, border: 'none',
                    fontFamily: bFonts.mono, fontSize: 13, lineHeight: 1.7,
                    color: bPalette.paper, letterSpacing: '0.02em',
                    outline: 'none', resize: 'vertical', tabSize: 2,
                  }}
                />
              </div>
            </>
          )}

          {/* ── 出处：text/quote/ref 显示 ── */}
          {(kind === 'text' || kind === 'quote' || kind === 'ref') && (
            <div style={{ marginBottom: 24 }}>
              <div style={fieldLabelStyle}>出 处</div>
              <input
                value={form.notes ?? ''}
                onChange={e => setForm(f => ({ ...f, notes: e.target.value || null }))}
                placeholder={kind === 'quote' || kind === 'ref' ? '— 作者 · 来源 · 年份' : '作者、来源、备注…'}
                style={{
                  width: '100%', border: 'none', background: 'transparent',
                  borderBottom: `1px solid ${bPalette.rule}`,
                  fontFamily: bFonts.latin, fontStyle: 'italic', fontSize: 14,
                  color: bPalette.inkMid, padding: '6px 0', outline: 'none',
                }}
              />
            </div>
          )}

          {/* ── 链接描述 ── */}
          {kind === 'link' && (
            <div style={{ marginBottom: 24 }}>
              <div style={fieldLabelStyle}>描 述（可选）</div>
              <textarea
                value={form.notes ?? ''}
                onChange={e => setForm(f => ({ ...f, notes: e.target.value || null }))}
                placeholder="这个链接关于什么…"
                style={{
                  width: '100%', minHeight: 80, padding: 12,
                  background: bPalette.paper, border: `1px solid ${bPalette.rule}`,
                  fontFamily: bFonts.display, fontSize: 14, lineHeight: 1.7,
                  color: bPalette.inkMid, outline: 'none', resize: 'vertical',
                }}
              />
            </div>
          )}

          {/* ── 标签（共用） ── */}
          <div style={{ marginBottom: 16 }}>
            <div style={fieldLabelStyle}>标 签</div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
              {form.tags.map(t => (
                <span key={t} style={{
                  fontFamily: bFonts.display, fontSize: 12, letterSpacing: '0.12em',
                  color: bPalette.paper, background: bPalette.ink,
                  padding: '5px 12px', display: 'inline-flex', alignItems: 'center', gap: 8,
                }}>
                  {t}
                  <span onClick={() => setForm(f => ({ ...f, tags: f.tags.filter(x => x !== t) }))} style={{ color: gold, opacity: 0.7, cursor: 'pointer' }}>×</span>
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
                placeholder="+ 添加"
                style={{
                  background: 'transparent', border: `1px dashed ${bPalette.ruleStrong}`,
                  fontFamily: bFonts.display, fontSize: 12, letterSpacing: '0.08em',
                  color: bPalette.inkMute, padding: '5px 12px', outline: 'none', width: 110,
                }}
              />
            </div>
            {presets.length > 0 && (
              <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'baseline' }}>
                <span style={{ fontFamily: bFonts.mono, fontSize: 9, color: bPalette.inkMute, letterSpacing: '0.22em' }}>常用 ›</span>
                {presets.filter(p => !form.tags.includes(p)).map(p => (
                  <span key={p} onClick={() => addTag(p)} style={{ fontFamily: bFonts.display, fontSize: 12, color: bPalette.inkMid, letterSpacing: '0.08em', cursor: 'pointer' }}>{p}</span>
                ))}
              </div>
            )}
          </div>

          {/* ── 附件（图像和代码不需要） ── */}
          {kind !== 'image' && kind !== 'code' && (
            <div style={{ marginBottom: 16 }}>
              <div style={fieldLabelStyle}>附 件（≤ 500 KB）</div>
              <label style={{
                display: 'inline-flex', alignItems: 'center', gap: 10,
                fontFamily: bFonts.mono, fontSize: 9, color: bPalette.inkMid,
                letterSpacing: '0.22em', padding: '8px 18px',
                border: `1px solid ${bPalette.rule}`, cursor: 'pointer',
              }}>
                <span style={{ width: 4, height: 4, background: bPalette.inkMid, transform: 'rotate(45deg)', flexShrink: 0 }} />
                附 加 文 件
                <input type="file" onChange={handleFileAdd} style={{ display: 'none' }} />
              </label>
              {form.files.map(f => (
                <div key={f.id} style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8 }}>
                  <span style={{ fontFamily: bFonts.mono, fontSize: 10, color: goldDeep, border: `1px solid ${bPalette.rule}`, padding: '4px 10px', letterSpacing: '0.14em' }}>◆ {f.name}</span>
                  <span onClick={() => setForm(fr => ({ ...fr, files: fr.files.filter(x => x.id !== f.id) }))} style={{ cursor: 'pointer', color: bPalette.inkMute, fontSize: 14, lineHeight: 1 }}>×</span>
                </div>
              ))}
            </div>
          )}

          {/* ── 图片预览（仅文字类型粘贴图片时显示） ── */}
          {kind === 'text' && form.image && (
            <div style={{ marginBottom: 16 }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={form.image} alt="" style={{ maxWidth: '100%', maxHeight: 200, border: `1px solid ${bPalette.rule}` }} />
              <span onClick={() => setForm(f => ({ ...f, image: null }))} style={{ cursor: 'pointer', fontFamily: bFonts.mono, fontSize: 9, color: bPalette.inkMute, letterSpacing: '0.22em', marginLeft: 8 }}>移除图片</span>
            </div>
          )}

          {/* ── 中转站（共用） ── */}
          <div
            onClick={() => setForm(f => ({ ...f, transit: !f.transit }))}
            style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}
          >
            <span style={{
              width: 14, height: 14, flexShrink: 0,
              border: `1px solid ${form.transit ? gold : bPalette.ruleStrong}`,
              background: form.transit ? bPalette.ink : 'transparent',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              transition: 'all .15s',
            }}>
              {form.transit && (
                <span style={{ width: 5, height: 5, background: gold, transform: 'rotate(45deg)' }} />
              )}
            </span>
            <span style={{ fontFamily: bFonts.display, fontSize: 13, color: bPalette.inkMid, letterSpacing: '0.04em' }}>
              暂存到中转站（7天后自动删除）
            </span>
          </div>
        </div>

        {/* footer */}
        <footer style={{
          padding: '20px 40px', borderTop: `1px solid ${bPalette.rule}`,
          background: bPalette.paperLo, display: 'flex', justifyContent: 'space-between',
          alignItems: 'center', position: 'relative',
        }}>
          <span style={{ position: 'absolute', bottom: 8, left: 8, width: 12, height: 12, borderLeft: `1px solid ${gold}`, borderBottom: `1px solid ${gold}` }} />
          <span style={{ position: 'absolute', bottom: 8, right: 8, width: 12, height: 12, borderRight: `1px solid ${gold}`, borderBottom: `1px solid ${gold}` }} />
          <span style={{ fontFamily: bFonts.mono, fontSize: 9, color: bPalette.inkMute, letterSpacing: '0.22em' }}>
            <span style={{ color: gold }}>⌘ ↵</span> 入档 · esc 取消
          </span>
          <div style={{ display: 'flex', gap: 12 }}>
            <button onClick={onClose} style={{
              fontFamily: bFonts.display, fontSize: 12, padding: '10px 22px',
              background: 'transparent', border: `1px solid ${bPalette.rule}`,
              color: bPalette.inkMid, letterSpacing: '0.2em', cursor: 'pointer',
            }}>取 消</button>
            <button
              onClick={e => { e.preventDefault(); handleSubmit() }}
              disabled={saving}
              style={{
                fontFamily: bFonts.display, fontSize: 12, padding: '10px 22px',
                background: bPalette.ink, border: 'none',
                color: bPalette.paper, letterSpacing: '0.24em', cursor: 'pointer',
                display: 'inline-flex', alignItems: 'center', gap: 12,
                opacity: saving ? 0.6 : 1,
              }}
            >
              <span style={{ width: 5, height: 5, background: gold, transform: 'rotate(45deg)' }} />
              {saving ? '保存中…' : '入  档'}
            </button>
          </div>
        </footer>
      </div>
    </div>
  )
}
