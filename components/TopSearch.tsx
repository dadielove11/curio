'use client'
import { useEffect, useRef } from 'react'
import type { ViewMode } from '@/hooks/useFilters'

type Props = {
  query: string
  onQueryChange: (q: string) => void
  viewMode: ViewMode
  onViewModeChange: (v: ViewMode) => void
  bulkMode: boolean
  onBulkToggle: () => void
  totalCount: number
  filteredCount: number
}

export function TopSearch({
  query, onQueryChange, viewMode, onViewModeChange,
  bulkMode, onBulkToggle, totalCount, filteredCount,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === '/' && document.activeElement !== inputRef.current) {
        e.preventDefault()
        inputRef.current?.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  const statsText = filteredCount < totalCount
    ? `${filteredCount} / ${totalCount} 条`
    : `共 ${totalCount} 条`

  return (
    <div className="top-search">
      <div className="search-row">
        <input
          ref={inputRef}
          className="search-input"
          placeholder="搜索内容、标签…"
          value={query}
          onChange={e => onQueryChange(e.target.value)}
        />
        <div className="stats-bar">
          <span>{statsText}</span>
          <button onClick={() => onViewModeChange(viewMode === 'list' ? 'grid' : 'list')}>
            {viewMode === 'list' ? '⊞' : '☰'}
          </button>
          <button onClick={onBulkToggle}>{bulkMode ? '退出选择' : '选择'}</button>
        </div>
      </div>
      <div className="search-divider" />
    </div>
  )
}
