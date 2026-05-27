'use client'
import { useEffect, useState, useRef } from 'react'
import type { Entry } from '@/lib/schema'
import { bPalette, gold, goldDeep, bFonts } from '@/lib/bpDesign'

type Props = {
  entry: Entry
  allEntries: Entry[]
  position: string
  hasPrev: boolean
  hasNext: boolean
  onClose: () => void
  onEdit: () => void
  onDelete: () => void
  onPin: (entry: Entry) => void
  onTag: (tag: string) => void
  onPrev: () => void
  onNext: () => void
  onImageClick: (src: string) => void
}

const KIND_LABEL: Record<string, string> = {
  text: '文字', quote: '摘抄', link: '链接',
  image: '图像', code: '代码', ref: '引文',
}

function entryKind(entry: Entry) {
  if (entry.kind && KIND_LABEL[entry.kind]) return KIND_LABEL[entry.kind]
  if (entry.image) return '图像'
  if (entry.files.length > 0) return '附件'
  if (entry.transit) return '中转'
  return '文字'
}

function entryNo(entry: Entry) {
  return entry.id.replace(/\D/g, '').slice(-3).padStart(3, '0')
}

export function DetailPanel({
  entry, allEntries, position,
  hasPrev, hasNext,
  onClose, onEdit, onDelete, onPin, onTag, onPrev, onNext, onImageClick,
}: Props) {
  const [pinning, setPinning] = useState(false)
  const [deleteState, setDeleteState] = useState<'idle' | 'confirm' | 'deleting'>('idle')
  const confirmTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    setPinning(false)
    setDeleteState('idle')
    if (confirmTimerRef.current) clearTimeout(confirmTimerRef.current)
  }, [entry.id])

  useEffect(() => {
    return () => { if (confirmTimerRef.current) clearTimeout(confirmTimerRef.current) }
  }, [])

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowLeft'  && hasPrev) { e.preventDefault(); onPrev() }
      if (e.key === 'ArrowRight' && hasNext) { e.preventDefault(); onNext() }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose, onPrev, onNext, hasPrev, hasNext])

  async function handlePin() {
    if (pinning) return
    setPinning(true)
    try { await Promise.resolve(onPin(entry)) } finally { setPinning(false) }
  }

  function handleDelete() {
    if (deleteState === 'idle') {
      setDeleteState('confirm')
      confirmTimerRef.current = setTimeout(() => setDeleteState('idle'), 3000)
    } else if (deleteState === 'confirm') {
      if (confirmTimerRef.current) clearTimeout(confirmTimerRef.current)
      setDeleteState('deleting')
      onDelete()
    }
  }

  const no   = entryNo(entry)
  const kind = entryKind(entry)
  const d    = new Date(entry.updatedAt)
  const date = `${d.getMonth() + 1}.${d.getDate()}`

  const navBtnStyle: React.CSSProperties = {
    position: 'absolute', top: '50%', transform: 'translateY(-50%)',
    background: 'rgba(244,237,224,0.12)', color: 'rgba(244,237,224,0.85)',
    border: '1px solid rgba(244,237,224,0.18)',
    width: 48, height: 48, borderRadius: '50%',
    cursor: 'pointer', fontSize: 18, lineHeight: 1,
    display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2,
    fontFamily: bFonts.latin, fontStyle: 'italic',
    transition: 'background .15s',
    outline: 'none',
  }

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, background: 'rgba(34,29,18,0.45)',
        backdropFilter: 'blur(10px)', zIndex: 50,
        animation: 'bpFadeIn .25s ease-out',
        display: 'flex', alignItems: 'stretch', justifyContent: 'stretch',
      }}
    >
      {hasPrev && (
        <button
          onClick={e => { e.stopPropagation(); onPrev() }}
          title="上一件 ←"
          style={{ ...navBtnStyle, left: 24 }}
          onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(244,237,224,0.22)' }}
          onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(244,237,224,0.12)' }}
        >←</button>
      )}
      {hasNext && (
        <button
          onClick={e => { e.stopPropagation(); onNext() }}
          title="下一件 →"
          style={{ ...navBtnStyle, right: 24 }}
          onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(244,237,224,0.22)' }}
          onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(244,237,224,0.12)' }}
        >→</button>
      )}

      <div style={{
        position: 'absolute', top: 24, left: '50%', transform: 'translateX(-50%)',
        fontFamily: bFonts.mono, fontSize: 10, letterSpacing: '0.32em',
        color: 'rgba(244,237,224,0.6)', zIndex: 2,
      }}>{position}</div>

      <div
        onClick={e => e.stopPropagation()}
        style={{
          margin: 'auto',
          width: 'min(1180px, 96%)', maxHeight: '94vh',
          background: bPalette.paper,
          boxShadow: '0 60px 120px -30px rgba(34,29,18,0.6), 0 0 0 1px rgba(34,29,18,0.10)',
          display: 'grid', gridTemplateColumns: '1fr 340px',
          animation: 'bpSlideUp .35s cubic-bezier(.2,.7,.3,1)',
          overflow: 'hidden',
        }}
      >
        {/* reading column */}
        <div style={{ padding: '40px 56px 56px', overflow: 'auto' }}>
          {/* breadcrumb */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, fontFamily: bFonts.display, fontSize: 12, color: bPalette.inkMid, letterSpacing: '0.1em' }}>
              <span onClick={onClose} style={{ fontFamily: bFonts.latin, fontStyle: 'italic', color: gold, cursor: 'pointer' }}>← 返回册页</span>
              <span style={{ color: bPalette.inkMute }}>/</span>
              <span>{kind}</span>
              <span style={{ color: bPalette.inkMute }}>/</span>
              <span style={{ color: bPalette.ink }}>№ {no}</span>
            </div>
          </div>

          <div style={{ fontFamily: bFonts.mono, fontSize: 10, color: gold, letterSpacing: '0.36em', marginBottom: 20 }}>
            FOLIO · {kind.toUpperCase()} · {d.getFullYear()} · {date}
          </div>

          <div style={{ fontFamily: bFonts.latin, fontStyle: 'italic', fontSize: 52, color: gold, lineHeight: 1, marginBottom: 8 }}>
            № {no}
          </div>

          {entry.title && (
            <h1 style={{ margin: 0, fontFamily: bFonts.display, fontWeight: 500, fontSize: 38, color: bPalette.ink, lineHeight: 1.3, letterSpacing: '0.04em', marginBottom: 32 }}>
              {entry.title}
            </h1>
          )}

          {entry.image && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={entry.image}
              alt=""
              style={{ width: '100%', maxHeight: 360, objectFit: 'cover', marginBottom: 32, cursor: 'zoom-in' }}
              onClick={() => onImageClick(entry.image!)}
            />
          )}

          {entry.content && (
            <>
              {(entry.kind === 'text' || !entry.kind) && (
                <p style={{ margin: '0 0 24px', fontFamily: bFonts.display, fontSize: 16, lineHeight: 1.95, color: bPalette.inkMid, maxWidth: 580 }}>
                  {entry.content}
                </p>
              )}

              {(entry.kind === 'quote' || entry.kind === 'ref') && (
                <blockquote style={{
                  margin: '0 0 24px', padding: '0 0 0 24px',
                  borderLeft: `3px solid ${entry.kind === 'quote' ? gold : bPalette.inkMute}`,
                  fontFamily: bFonts.display, fontStyle: 'italic',
                  fontSize: 22, lineHeight: 2, color: bPalette.inkMid, maxWidth: 560,
                }}>
                  {entry.content}
                </blockquote>
              )}

              {entry.kind === 'link' && (
                <div style={{ margin: '0 0 24px' }}>
                  <a
                    href={entry.content}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={e => e.stopPropagation()}
                    style={{
                      fontFamily: bFonts.mono, fontSize: 14, color: goldDeep,
                      letterSpacing: '0.06em', wordBreak: 'break-all',
                      textDecoration: 'none', borderBottom: `1px solid ${bPalette.rule}`,
                    }}
                  >{entry.content}</a>
                </div>
              )}

              {entry.kind === 'code' && (
                <div style={{ margin: '0 0 24px' }}>
                  {entry.notes && (
                    <div style={{ fontFamily: bFonts.mono, fontSize: 9, color: goldDeep, letterSpacing: '0.32em', textTransform: 'uppercase', marginBottom: 8 }}>
                      {entry.notes}
                    </div>
                  )}
                  <pre style={{
                    padding: '20px 24px', background: bPalette.ink, overflow: 'auto',
                    fontFamily: bFonts.mono, fontSize: 13, lineHeight: 1.75,
                    color: bPalette.paper, letterSpacing: '0.02em', margin: 0,
                  }}>
                    <code>{entry.content}</code>
                  </pre>
                </div>
              )}

              {entry.kind === 'image' && entry.content && (
                <p style={{ margin: '0 0 24px', fontFamily: bFonts.display, fontSize: 16, lineHeight: 1.95, color: bPalette.inkMid, maxWidth: 580 }}>
                  {entry.content}
                </p>
              )}
            </>
          )}

          {entry.notes && entry.kind !== 'code' && (
            <div style={{ fontFamily: bFonts.latin, fontStyle: 'italic', fontSize: 14, color: bPalette.inkMute, paddingLeft: 16, borderLeft: `1px solid ${bPalette.rule}` }}>
              — {entry.notes}
            </div>
          )}

          {entry.files.length > 0 && (
            <div style={{ marginTop: 24, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {entry.files.map(f => (
                <span key={f.id} style={{ fontFamily: bFonts.mono, fontSize: 10, color: goldDeep, border: `1px solid ${bPalette.rule}`, padding: '4px 10px', letterSpacing: '0.18em' }}>
                  📎 {f.name}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* meta aside */}
        <aside style={{ background: bPalette.mat, padding: '40px 32px', borderLeft: `1px solid ${bPalette.rule}`, overflow: 'auto', display: 'flex', flexDirection: 'column' }}>
          <button
            onClick={onClose}
            style={{ alignSelf: 'flex-end', background: 'transparent', border: 'none', fontFamily: bFonts.latin, fontSize: 24, color: bPalette.inkMute, cursor: 'pointer', marginBottom: 18 }}
          >✕</button>

          <div style={{ marginBottom: 32 }}>
            <div style={{ fontFamily: bFonts.mono, fontSize: 9, color: bPalette.inkMute, letterSpacing: '0.32em', marginBottom: 8 }}>入 档</div>
            <div style={{ fontFamily: bFonts.latin, fontStyle: 'italic', fontSize: 22, color: bPalette.ink }}>
              {d.getFullYear()} · {d.getMonth() + 1} · {d.getDate()}
            </div>
          </div>

          <div style={{ marginBottom: 32 }}>
            <div style={{ fontFamily: bFonts.mono, fontSize: 9, color: bPalette.inkMute, letterSpacing: '0.32em', marginBottom: 12 }}>标 签</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {entry.tags.map(t => {
                const count = allEntries.filter(e => e.tags.includes(t)).length
                return (
                  <div key={t} onClick={() => { onTag(t); onClose() }} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', borderBottom: `1px solid ${bPalette.rule}`, paddingBottom: 6, cursor: 'pointer' }}>
                    <span style={{ fontFamily: bFonts.display, fontSize: 14, color: bPalette.ink, letterSpacing: '0.06em' }}>{t}</span>
                    <span style={{ fontFamily: bFonts.latin, fontStyle: 'italic', fontSize: 13, color: gold }}>{count} 件</span>
                  </div>
                )
              })}
              {entry.tags.length === 0 && (
                <span style={{ fontFamily: bFonts.latin, fontStyle: 'italic', fontSize: 13, color: bPalette.inkMute }}>暂无标签</span>
              )}
            </div>
          </div>

          {entry.notes && entry.kind !== 'code' && (
            <div style={{ marginBottom: 32 }}>
              <div style={{ fontFamily: bFonts.mono, fontSize: 9, color: bPalette.inkMute, letterSpacing: '0.32em', marginBottom: 12 }}>
                {entry.kind === 'link' ? '描 述' : entry.kind === 'image' ? '来 源' : '批 注'}
              </div>
              <div style={{ fontFamily: bFonts.display, fontSize: 13, lineHeight: 1.8, color: bPalette.inkMid, whiteSpace: 'pre-wrap' }}>{entry.notes}</div>
            </div>
          )}

          <div style={{ marginTop: 'auto', display: 'flex', gap: 18, fontFamily: bFonts.mono, fontSize: 9, color: bPalette.inkMute, letterSpacing: '0.28em' }}>
            <span onClick={onEdit} style={{ cursor: 'pointer', transition: 'color .15s' }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.color = bPalette.ink }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.color = bPalette.inkMute }}
            >编 辑</span>
            <span
              onClick={handlePin}
              style={{
                cursor: pinning ? 'default' : 'pointer',
                color: pinning ? bPalette.inkMute : entry.pinned ? gold : bPalette.inkMute,
                opacity: pinning ? 0.5 : 1,
                transition: 'color .15s, opacity .15s',
              }}
              onMouseEnter={e => { if (!pinning) (e.currentTarget as HTMLElement).style.color = gold }}
              onMouseLeave={e => { if (!pinning) (e.currentTarget as HTMLElement).style.color = entry.pinned ? gold : bPalette.inkMute }}
            >{pinning ? '…' : entry.pinned ? '取消置顶' : '置  顶'}</span>
            <span
              onClick={handleDelete}
              style={{
                cursor: deleteState === 'deleting' ? 'default' : 'pointer',
                color: deleteState === 'confirm' ? '#c0392b' : deleteState === 'deleting' ? bPalette.inkMute : bPalette.inkMute,
                opacity: deleteState === 'deleting' ? 0.5 : 1,
                fontWeight: deleteState === 'confirm' ? 600 : undefined,
                transition: 'color .15s, opacity .15s',
              }}
              onMouseEnter={e => { if (deleteState === 'idle') (e.currentTarget as HTMLElement).style.color = '#8c2020' }}
              onMouseLeave={e => { if (deleteState === 'idle') (e.currentTarget as HTMLElement).style.color = bPalette.inkMute }}
            >{deleteState === 'deleting' ? '…' : deleteState === 'confirm' ? '确 认？' : '删 除'}</span>
          </div>
        </aside>
      </div>
    </div>
  )
}
