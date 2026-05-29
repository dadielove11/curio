'use client'
import { useMemo } from 'react'
import type { Entry } from '@/lib/schema'
import { EntryCard } from './EntryCard'
import type { ViewMode } from '@/hooks/useFilters'
import { bPalette, gold, goldDeep, bFonts } from '@/lib/bpDesign'

type Props = {
  entries: Entry[]
  viewMode: ViewMode
  pinnedIds: Set<string>
  onOpen: (entry: Entry) => void
  onTagClick: (tag: string) => void
  onPin: (entry: Entry) => void
}

function IndexView({ entries, onTagClick, onOpen }: { entries: Entry[]; onTagClick: (tag: string) => void; onOpen: (entry: Entry) => void }) {
  const counts = useMemo(() => {
    const m: Record<string, number> = {}
    entries.forEach(e => e.tags.forEach(t => { m[t] = (m[t] || 0) + 1 }))
    return m
  }, [entries])
  const tagSorted = Object.entries(counts).sort((a, b) => b[1] - a[1])
  const maxN = tagSorted[0]?.[1] ?? 1
  const sizeFor = (n: number) => 14 + (n / maxN) * 30

  const grouped = useMemo(() => {
    const groups: Record<string, [string, number][]> = {}
    tagSorted.forEach(([t, n]) => {
      const key = t[0]
      if (!groups[key]) groups[key] = []
      groups[key].push([t, n])
    })
    return Object.entries(groups)
  }, [tagSorted])

  return (
    <div style={{ flex: 1, padding: '40px 64px 80px', overflow: 'auto', display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: 64 }}>
      <div>
        <div style={{ fontFamily: bFonts.mono, fontSize: 9, color: bPalette.inkMute, letterSpacing: '0.32em', marginBottom: 24 }}>
          按 频 次 · 大 字 即 多
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px 24px', alignItems: 'baseline' }}>
          {tagSorted.map(([t, n]) => (
            <span
              key={t}
              onClick={() => onTagClick(t)}
              style={{
                fontFamily: bFonts.display,
                fontSize: sizeFor(n), lineHeight: 1.1,
                color: n >= maxN * 0.6 ? bPalette.ink : bPalette.inkMid,
                letterSpacing: '0.04em', cursor: 'pointer',
                transition: 'color .15s',
                display: 'inline-flex', alignItems: 'baseline', gap: 4,
              }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.color = gold }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.color = n >= maxN * 0.6 ? bPalette.ink : bPalette.inkMid }}
            >
              {t}
              <span style={{ fontFamily: bFonts.latin, fontStyle: 'italic', fontSize: Math.max(11, sizeFor(n) * 0.35), color: gold }}>{n}</span>
            </span>
          ))}
        </div>
      </div>

      <aside style={{ borderLeft: `1px solid ${bPalette.rule}`, paddingLeft: 36 }}>
        <div style={{ fontFamily: bFonts.mono, fontSize: 9, color: bPalette.inkMute, letterSpacing: '0.32em', marginBottom: 24 }}>
          按 首 字
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {grouped.map(([h, list]) => (
            <div key={h} style={{ display: 'flex', gap: 22, padding: '10px 0', borderBottom: `1px solid ${bPalette.rule}`, alignItems: 'baseline' }}>
              <span style={{ fontFamily: bFonts.latin, fontStyle: 'italic', fontSize: 22, color: gold, minWidth: 32 }}>{h}</span>
              <div style={{ flex: 1, display: 'flex', flexWrap: 'wrap', gap: '8px 18px' }}>
                {list.map(([t, n]) => (
                  <span key={t} onClick={() => onTagClick(t)} style={{ fontFamily: bFonts.display, fontSize: 13, color: bPalette.inkMid, letterSpacing: '0.06em', cursor: 'pointer' }}>
                    {t}<span style={{ color: bPalette.inkMute, fontSize: 11, marginLeft: 4 }}>· {n}</span>
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </aside>
    </div>
  )
}

function TimelineView({ entries, pinnedIds, onOpen, onTagClick, onPin }: { entries: Entry[]; pinnedIds: Set<string>; onOpen: (e: Entry) => void; onTagClick: (t: string) => void; onPin: (e: Entry) => void }) {
  const ROMAN = ['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII']
  const MONTH_ZH = ['一','二','三','四','五','六','七','八','九','十','十一','十二']

  const groups = useMemo(() => {
    const m: Record<string, Entry[]> = {}
    entries.forEach(e => {
      const d = new Date(e.updatedAt)
      const key = `${d.getFullYear()}-${d.getMonth()}`
      if (!m[key]) m[key] = []
      m[key].push(e)
    })
    return Object.entries(m).map(([key, items]) => {
      const month = parseInt(key.split('-')[1], 10)
      return { key, roman: ROMAN[month], label: `二〇${MONTH_ZH[month]}月`, items }
    })
  }, [entries])

  return (
    <div style={{ flex: 1, padding: '0 0 80px', overflow: 'auto' }}>
      {groups.map((g, gi) => (
        <section key={g.key} style={{ padding: '40px 64px 28px', borderBottom: gi < groups.length - 1 ? `1px dashed ${bPalette.rule}` : 'none' }}>
          <header style={{ display: 'flex', alignItems: 'baseline', gap: 18, marginBottom: 24 }}>
            <span style={{ fontFamily: bFonts.latin, fontStyle: 'italic', fontSize: 44, color: gold, lineHeight: 1, letterSpacing: '0.04em' }}>{g.roman}</span>
            <h2 style={{ margin: 0, fontFamily: bFonts.display, fontWeight: 500, fontSize: 22, color: bPalette.ink, letterSpacing: '0.06em' }}>{g.label}</h2>
            <span style={{ flex: 1, height: 1, background: `linear-gradient(90deg,${bPalette.ruleStrong} 0 24px,transparent 24px)` }} />
            <span style={{ fontFamily: bFonts.latin, fontStyle: 'italic', fontSize: 14, color: bPalette.inkMute }}>{g.items.length} 件</span>
          </header>
          <div style={{ columnCount: 3, columnGap: 32 }}>
            {g.items.map(e => (
              <EntryCard key={e.id} entry={e} pinned={pinnedIds.has(e.id)} onOpen={onOpen} onTagClick={onTagClick} onPin={onPin} />
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}

export function EntryGrid({ entries, viewMode, pinnedIds, onOpen, onTagClick, onPin }: Props) {
  if (viewMode === 'index') {
    return <IndexView entries={entries} onTagClick={onTagClick} onOpen={onOpen} />
  }

  if (viewMode === 'timeline') {
    return <TimelineView entries={entries} pinnedIds={pinnedIds} onOpen={onOpen} onTagClick={onTagClick} onPin={onPin} />
  }

  return (
    <div style={{ flex: 1, padding: '36px 64px 100px', overflow: 'auto' }}>
      <div style={{ columnCount: 3, columnGap: 32 }}>
        {entries.map(e => (
          <EntryCard key={e.id} entry={e} pinned={pinnedIds.has(e.id)} onOpen={onOpen} onTagClick={onTagClick} onPin={onPin} />
        ))}
      </div>
    </div>
  )
}
