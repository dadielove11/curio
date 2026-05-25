'use client'
import { useState, useEffect } from 'react'
import { useEntries } from '@/hooks/useEntries'
import { useFilters } from '@/hooks/useFilters'
import { Sidebar } from '@/components/Sidebar'
import { TopSearch } from '@/components/TopSearch'
import { TagStrip } from '@/components/TagStrip'
import { EntryGrid } from '@/components/EntryGrid'
import { ComposePanel } from '@/components/ComposePanel'
import { Lightbox } from '@/components/Lightbox'
import { EmptyCollection } from '@/components/EmptyCollection'
import type { Entry } from '@/lib/schema'

export default function AppPage() {
  const { entries, loading, addEntry, updateEntry, deleteEntry } = useEntries()
  const filters = useFilters(entries)

  const [compose, setCompose] = useState<{ open: boolean; editing: Entry | null }>({
    open: false, editing: null,
  })
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null)
  const [presets, setPresets] = useState<string[]>([])
  const [isDark, setIsDark] = useState(false)

  useEffect(() => {
    fetch('/api/presets').then(r => r.json()).then(setPresets).catch(() => {})

    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    const saved = localStorage.getItem('curio_theme')
    const dark = saved ? saved === 'dark' : prefersDark
    setIsDark(dark)
    document.body.classList.toggle('dark', dark)
  }, [])

  function toggleTheme() {
    const next = !isDark
    setIsDark(next)
    document.body.classList.toggle('dark', next)
    localStorage.setItem('curio_theme', next ? 'dark' : 'light')
  }

  function openCompose(entry: Entry | null = null) {
    setCompose({ open: true, editing: entry })
  }

  async function handleSave(data: Omit<Entry, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) {
    if (compose.editing) {
      await updateEntry(compose.editing.id, data)
    } else {
      await addEntry(data)
    }
  }

  async function handleDelete(id: string) {
    await deleteEntry(id)
  }

  async function handlePin(entry: Entry) {
    await updateEntry(entry.id, { pinned: !entry.pinned })
  }

  function handleTagClick(tag: string) {
    filters.setActiveTag(filters.activeTag === tag ? null : tag)
  }

  return (
    <>
      <div className="ambient" />
      <Sidebar
        onAddClick={() => openCompose()}
        isDark={isDark}
        onThemeToggle={toggleTheme}
      />
      <div className="main-wrap">
        <TopSearch
          query={filters.query}
          onQueryChange={filters.setQuery}
          viewMode={filters.viewMode}
          onViewModeChange={filters.setViewMode}
          bulkMode={filters.bulkMode}
          onBulkToggle={() => filters.bulkMode ? filters.exitBulk() : filters.setBulkMode(true)}
          totalCount={entries.length}
          filteredCount={filters.filteredEntries.length}
        />
        <TagStrip
          entries={entries}
          quickFilter={filters.quickFilter}
          activeTag={filters.activeTag}
          onQuickFilter={filters.setQuickFilter}
          onTagClick={filters.setActiveTag}
        />
        <div className="content">
          {loading && (
            <div style={{ padding: 60, textAlign: 'center', color: 'var(--ink-3)' }}>加载中…</div>
          )}
          {!loading && entries.length === 0 && (
            <EmptyCollection onAddClick={() => openCompose()} />
          )}
          {!loading && entries.length > 0 && (
            <EntryGrid
              entries={filters.filteredEntries}
              bulkMode={filters.bulkMode}
              selectedIds={filters.selectedIds}
              viewMode={filters.viewMode}
              onSelect={filters.toggleSelected}
              onEdit={entry => openCompose(entry)}
              onDelete={handleDelete}
              onPin={handlePin}
              onTagClick={handleTagClick}
              onImageClick={setLightboxSrc}
            />
          )}
        </div>
      </div>
      <ComposePanel
        open={compose.open}
        editingEntry={compose.editing}
        presets={presets}
        onSave={handleSave}
        onClose={() => setCompose({ open: false, editing: null })}
      />
      <Lightbox src={lightboxSrc} onClose={() => setLightboxSrc(null)} />
    </>
  )
}
