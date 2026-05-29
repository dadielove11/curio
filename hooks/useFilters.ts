'use client'
import { useState, useMemo } from 'react'
import type { Entry } from '@/lib/schema'

export type QuickFilter = 'all' | 'pinned' | 'images' | 'recent' | 'files' | 'transit'
export type ViewMode = 'album' | 'index' | 'timeline'

const WEEK_MS = 7 * 24 * 60 * 60 * 1000

export function filterEntries(
  entries: Entry[],
  query: string,
  quickFilter: QuickFilter,
  activeTag: string | null,
): Entry[] {
  const q = query.trim().toLowerCase()
  const now = Date.now()

  return entries.filter(e => {
    if (q) {
      const hit =
        (e.title ?? '').toLowerCase().includes(q) ||
        e.content.toLowerCase().includes(q) ||
        e.tags.some(t => t.toLowerCase().includes(q))
      if (!hit) return false
    }
    if (activeTag && !e.tags.includes(activeTag)) return false
    if (quickFilter === 'pinned') return e.pinned
    if (quickFilter === 'images') return !!e.image
    if (quickFilter === 'recent') return e.updatedAt > now - WEEK_MS
    if (quickFilter === 'files') return e.files.length > 0
    if (quickFilter === 'transit') return e.transit && !!e.expiresAt && e.expiresAt > now
    return true
  }).sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1
    return b.updatedAt - a.updatedAt
  })
}

export function useFilters(entries: Entry[]) {
  const [query, setQuery] = useState('')
  const [quickFilter, setQuickFilter] = useState<QuickFilter>('all')
  const [activeTag, setActiveTag] = useState<string | null>(null)
  const [viewMode, setViewMode] = useState<ViewMode>('album')
  const [bulkMode, setBulkMode] = useState(false)
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())

  const filteredEntries = useMemo(
    () => filterEntries(entries, query, quickFilter, activeTag),
    [entries, query, quickFilter, activeTag],
  )

  function toggleSelected(id: string) {
    setSelectedIds(prev => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  function exitBulk() {
    setBulkMode(false)
    setSelectedIds(new Set())
  }

  return {
    query, setQuery,
    quickFilter, setQuickFilter,
    activeTag, setActiveTag,
    viewMode, setViewMode,
    bulkMode, setBulkMode,
    selectedIds, toggleSelected, exitBulk,
    filteredEntries,
  }
}
