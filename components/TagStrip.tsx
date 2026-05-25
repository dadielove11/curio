'use client'
import type { QuickFilter } from '@/hooks/useFilters'
import type { Entry } from '@/lib/schema'

const PILL_ICONS: Record<string, string> = {
  all: '◎', pinned: '★', images: '🖼', recent: '🕐', files: '📎', transit: '📬',
}
const FILTER_LABELS: Record<QuickFilter, string> = {
  all: '全部', pinned: '置顶', images: '含图片', recent: '最近7天', files: '含附件', transit: '中转站',
}
const QUICK_FILTERS: QuickFilter[] = ['all', 'pinned', 'images', 'recent', 'files', 'transit']

type Props = {
  entries: Entry[]
  quickFilter: QuickFilter
  activeTag: string | null
  onQuickFilter: (f: QuickFilter) => void
  onTagClick: (tag: string | null) => void
}

export function TagStrip({ entries, quickFilter, activeTag, onQuickFilter, onTagClick }: Props) {
  const hasFiles = entries.some(e => e.files.length > 0)
  const usedTags = [...new Set(entries.flatMap(e => e.tags))]

  return (
    <div className="tag-strip-wrap">
      <div className="tag-strip">
        {QUICK_FILTERS
          .filter(f => f !== 'files' || hasFiles)
          .map(f => (
            <button
              key={f}
              className={`pill-btn${quickFilter === f ? ' active' : ''}`}
              onClick={() => onQuickFilter(f)}
            >
              <span className="pill-icon">{PILL_ICONS[f]}</span>
              {FILTER_LABELS[f]}
            </button>
          ))}
        {usedTags.map(tag => (
          <span
            key={tag}
            className={`tag-chip${activeTag === tag ? ' active' : ''}`}
            onClick={() => onTagClick(activeTag === tag ? null : tag)}
          >
            {tag}
          </span>
        ))}
      </div>
    </div>
  )
}
