'use client'
import { useState } from 'react'
import type { Entry } from '@/lib/schema'
import { bPalette, gold, goldDeep, bFonts } from '@/lib/bpDesign'

type Props = {
  entry: Entry
  pinned: boolean
  onOpen: (entry: Entry) => void
  onTagClick: (tag: string) => void
  onPin: (entry: Entry) => void
}

const KIND_LABEL: Record<string, string> = {
  text: '文字', quote: '摘抄', link: '链接',
  image: '图像', code: '代码', ref: '引文',
}

function entryKindLabel(entry: Entry) {
  if (entry.kind && KIND_LABEL[entry.kind]) return KIND_LABEL[entry.kind]
  // fallback for old entries without kind
  if (entry.image) return '图像'
  if (entry.files.length > 0) return '附件'
  if (entry.transit) return '中转'
  return '文字'
}

function entryNo(entry: Entry) {
  return entry.id.replace(/\D/g, '').slice(-3).padStart(3, '0')
}

function entryDate(entry: Entry) {
  const d = new Date(entry.updatedAt)
  return `${d.getMonth() + 1}.${d.getDate()}`
}

function linkDomain(url: string) {
  try { return new URL(url).hostname.replace(/^www\./, '') } catch { return url }
}

export function EntryCard({ entry, pinned, onOpen, onTagClick, onPin }: Props) {
  const [hover, setHover] = useState(false)

  const no = entryNo(entry)
  const kind = entryKindLabel(entry)
  const date = entryDate(entry)
  const entryKind = entry.kind ?? 'text'

  return (
    <div
      onClick={() => onOpen(entry)}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        breakInside: 'avoid', marginBottom: 32,
        background: bPalette.mat,
        padding: '24px 28px 22px',
        position: 'relative',
        cursor: 'pointer',
        boxShadow: hover
          ? '0 1px 0 rgba(255,255,255,0.5) inset, 0 22px 40px -22px rgba(34,29,18,0.40), 0 1px 0 rgba(34,29,18,0.06)'
          : '0 1px 0 rgba(255,255,255,0.5) inset, 0 16px 32px -22px rgba(34,29,18,0.30), 0 1px 0 rgba(34,29,18,0.06)',
        transform: hover ? 'translateY(-3px)' : 'none',
        transition: 'transform .28s cubic-bezier(.2,.7,.3,1), box-shadow .28s',
      }}
    >
      {/* corner brackets */}
      <span style={{ position: 'absolute', top: 8, left: 8, width: 10, height: 10, borderLeft: `1px solid ${gold}`, borderTop: `1px solid ${gold}` }} />
      <span style={{ position: 'absolute', top: 8, right: 8, width: 10, height: 10, borderRight: `1px solid ${gold}`, borderTop: `1px solid ${gold}` }} />
      <span style={{ position: 'absolute', bottom: 8, left: 8, width: 10, height: 10, borderLeft: `1px solid ${gold}`, borderBottom: `1px solid ${gold}` }} />
      <span style={{ position: 'absolute', bottom: 8, right: 8, width: 10, height: 10, borderRight: `1px solid ${gold}`, borderBottom: `1px solid ${gold}` }} />

      {/* meta row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 12 }}>
        <span style={{ fontFamily: bFonts.latin, fontStyle: 'italic', fontSize: 14, color: gold, letterSpacing: '0.06em' }}>
          № {no}
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontFamily: bFonts.mono, fontSize: 9, color: bPalette.inkMute, letterSpacing: '0.22em', textTransform: 'uppercase' }}>
            {kind} · {date}
          </span>
          {entryKind === 'code' && entry.notes && (
            <span style={{ fontFamily: bFonts.mono, fontSize: 8, color: goldDeep, letterSpacing: '0.18em', textTransform: 'uppercase' }}>
              {entry.notes}
            </span>
          )}
          <span
            onClick={ev => { ev.stopPropagation(); onPin(entry) }}
            title={pinned ? '取消置顶' : '置顶'}
            style={{
              cursor: 'pointer', lineHeight: 1,
              opacity: pinned ? 1 : (hover ? 0.6 : 0),
              transition: 'opacity .2s, color .2s',
              color: pinned ? gold : bPalette.inkMute,
              fontFamily: bFonts.latin, fontSize: 14,
            }}
          >{pinned ? '✦' : '✧'}</span>
        </div>
      </div>

      {/* image */}
      {entry.image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={entry.image}
          alt=""
          style={{
            width: '100%', height: 200, objectFit: 'cover',
            marginBottom: 16, display: 'block',
          }}
          onClick={e => e.stopPropagation()}
        />
      )}

      {/* title */}
      {entry.title && (
        <h3 style={{
          margin: 0, marginBottom: entry.content || entry.notes ? 10 : 12,
          fontFamily: bFonts.display, fontWeight: 500, fontSize: 19,
          lineHeight: 1.35, color: bPalette.ink, letterSpacing: '0.03em',
        }}>
          {entry.title}
        </h3>
      )}

      {/* body — kind-aware */}
      {entryKind === 'link' && entry.content && (
        <div style={{ marginBottom: entry.notes ? 8 : 14 }}>
          <span style={{
            fontFamily: bFonts.mono, fontSize: 11, color: goldDeep,
            letterSpacing: '0.08em', wordBreak: 'break-all',
            display: '-webkit-box', WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical' as const, overflow: 'hidden',
          }}>
            {linkDomain(entry.content)}
          </span>
        </div>
      )}

      {entryKind === 'code' && entry.content && (
        <pre style={{
          margin: '0 0 10px', padding: '10px 14px',
          background: bPalette.ink, overflow: 'hidden',
          fontFamily: bFonts.mono, fontSize: 11, lineHeight: 1.6,
          color: bPalette.paper, letterSpacing: '0.02em',
          display: '-webkit-box', WebkitLineClamp: 5,
          WebkitBoxOrient: 'vertical' as const,
          whiteSpace: 'pre-wrap', wordBreak: 'break-all',
        }}><code>{entry.content}</code></pre>
      )}

      {(entryKind === 'quote' || entryKind === 'ref') && entry.content && (
        <p style={{
          margin: '0 0 10px', padding: '0 0 0 14px',
          borderLeft: `2px solid ${entryKind === 'quote' ? gold : bPalette.inkMute}`,
          fontFamily: bFonts.display, fontStyle: 'italic', fontSize: 14, lineHeight: 1.85,
          color: bPalette.inkMid,
          display: '-webkit-box', WebkitLineClamp: 5,
          WebkitBoxOrient: 'vertical' as const, overflow: 'hidden',
        }}>{entry.content}</p>
      )}

      {(entryKind === 'text' || entryKind === 'image' || !entry.kind) && entry.content && (
        <p style={{
          margin: 0, marginBottom: entry.notes ? 8 : 14,
          fontFamily: bFonts.display, fontSize: 14, lineHeight: 1.85,
          color: bPalette.inkMid, letterSpacing: '0.02em',
          display: '-webkit-box', WebkitLineClamp: 5,
          WebkitBoxOrient: 'vertical' as const, overflow: 'hidden',
        }}>{entry.content}</p>
      )}

      {/* notes as source citation */}
      {entry.notes && entryKind !== 'code' && (
        <div style={{
          fontFamily: bFonts.latin, fontStyle: 'italic', fontSize: 12,
          color: bPalette.inkMute, marginBottom: 14,
          paddingLeft: 14, borderLeft: `1px solid ${bPalette.rule}`,
        }}>
          {entry.notes}
        </div>
      )}

      {/* tags row */}
      <div style={{ paddingTop: 12, borderTop: `1px solid ${bPalette.rule}`, display: 'flex', gap: 16, alignItems: 'baseline' }}>
        {entry.tags.slice(0, 4).map(t => (
          <span
            key={t}
            onClick={ev => { ev.stopPropagation(); onTagClick(t) }}
            style={{
              fontFamily: bFonts.mono, fontSize: 9, color: goldDeep,
              letterSpacing: '0.28em', textTransform: 'uppercase', cursor: 'pointer',
            }}
          >{t}</span>
        ))}
      </div>
    </div>
  )
}
