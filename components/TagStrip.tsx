'use client'
import type { Entry } from '@/lib/schema'
import { bPalette, gold, bFonts } from '@/lib/bpDesign'

type Props = {
  entries: Entry[]
  activeTag: string | null
  onTagClick: (tag: string | null) => void
}

export function TagStrip({ entries, activeTag, onTagClick }: Props) {
  const tags = [...new Set(entries.flatMap(e => e.tags))].sort((a, b) =>
    a.localeCompare(b, 'zh-CN')
  )

  return (
    <div style={{
      padding: '20px 64px',
      display: 'flex', justifyContent: 'space-between',
      borderBottom: `1px solid ${bPalette.rule}`,
      flexWrap: 'wrap', gap: 16, flexShrink: 0,
      background: bPalette.paper,
    }}>
      <div style={{ display: 'flex', gap: 22, alignItems: 'baseline', flexWrap: 'wrap' }}>
        <span style={{
          fontFamily: bFonts.mono, fontSize: 9, color: gold, letterSpacing: '0.28em',
        }}>常翻 ›</span>
        {['全部', ...tags].map(t => (
          <span
            key={t}
            onClick={() => onTagClick(t === '全部' ? null : (activeTag === t ? null : t))}
            style={{
              fontFamily: bFonts.display, fontSize: 13,
              color: (t === '全部' ? activeTag === null : activeTag === t) ? bPalette.ink : bPalette.inkMid,
              letterSpacing: '0.1em',
              borderBottom: (t === '全部' ? activeTag === null : activeTag === t)
                ? `1px solid ${gold}` : '1px solid transparent',
              paddingBottom: 3, cursor: 'pointer',
              transition: 'color .15s',
            }}
          >{t}</span>
        ))}
      </div>
      <span style={{
        fontFamily: bFonts.latin, fontStyle: 'italic',
        fontSize: 13, color: bPalette.inkMute,
      }}>
        按 入档时序 · 倒序
      </span>
    </div>
  )
}
