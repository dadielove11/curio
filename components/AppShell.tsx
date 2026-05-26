'use client'
import { useState, useEffect, useMemo } from 'react'
import { useEntries } from '@/hooks/useEntries'
import { useFilters } from '@/hooks/useFilters'
import { Sidebar } from '@/components/Sidebar'
import { TopSearch } from '@/components/TopSearch'
import { TagStrip } from '@/components/TagStrip'
import { EntryGrid } from '@/components/EntryGrid'
import { ComposePanel } from '@/components/ComposePanel'
import { DetailPanel } from '@/components/DetailPanel'
import { Lightbox } from '@/components/Lightbox'
import type { Entry } from '@/lib/schema'
import { bPalette, gold, bFonts, grainBg } from '@/lib/bpDesign'

type UserProp = { name: string; image?: string | null }

export function AppShell({ user }: { user: UserProp }) {
  const { entries, loading, addEntry, updateEntry, deleteEntry } = useEntries()
  const filters = useFilters(entries)

  const [openEntry, setOpenEntry] = useState<Entry | null>(null)
  const [compose, setCompose] = useState<{ open: boolean; editing: Entry | null }>({ open: false, editing: null })
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null)
  const [presets, setPresets] = useState<string[]>([])
  const [now] = useState(() => Date.now())

  useEffect(() => {
    fetch('/api/presets')
      .then(r => r.ok ? r.json() : Promise.reject())
      .then(setPresets)
      .catch(() => {})
  }, [])

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === 'n') {
        e.preventDefault()
        setCompose({ open: true, editing: null })
      }
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        const el = document.querySelector<HTMLInputElement>('input[placeholder*="检 索"]')
        el?.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  const pinnedIds = useMemo(() => new Set(entries.filter(e => e.pinned).map(e => e.id)), [entries])

  const openIdx = openEntry ? filters.filteredEntries.findIndex(e => e.id === openEntry.id) : -1
  function onPrev() { if (openIdx > 0) setOpenEntry(filters.filteredEntries[openIdx - 1]) }
  function onNext() { if (openIdx >= 0 && openIdx < filters.filteredEntries.length - 1) setOpenEntry(filters.filteredEntries[openIdx + 1]) }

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
    <div style={{
      position: 'fixed', inset: 0,
      background: bPalette.paper,
      backgroundImage: grainBg,
      fontFamily: bFonts.display,
      display: 'flex',
      overflow: 'hidden',
    }}>
      <Sidebar
        quickFilter={filters.quickFilter}
        onQuickFilter={filters.setQuickFilter}
      />

      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', position: 'relative' }}>
        <TopSearch
          user={user}
          quickFilter={filters.quickFilter}
          activeTag={filters.activeTag}
          count={filters.filteredEntries.length}
          totalCount={entries.length}
          query={filters.query}
          onQueryChange={filters.setQuery}
          viewMode={filters.viewMode}
          onViewModeChange={filters.setViewMode}
        />
        <TagStrip
          entries={entries}
          activeTag={filters.activeTag}
          onTagClick={filters.setActiveTag}
        />

        {loading ? (
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ fontFamily: bFonts.mono, fontSize: 10, color: bPalette.inkMute, letterSpacing: '0.32em' }}>
              LOADING · 加 载 中
            </div>
          </div>
        ) : entries.length === 0 ? (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 80, textAlign: 'center' }}>
            <div style={{ fontFamily: bFonts.latin, fontStyle: 'italic', fontSize: 80, color: 'rgba(142,106,26,0.10)', lineHeight: 1, marginBottom: 24 }}>—</div>
            <div style={{ fontFamily: bFonts.mono, fontSize: 10, color: bPalette.inkMute, letterSpacing: '0.36em', marginBottom: 14 }}>ALBUM · 空 白 藏 册</div>
            <h2 style={{ margin: 0, fontFamily: bFonts.display, fontWeight: 500, fontSize: 28, color: bPalette.ink, letterSpacing: '0.06em', lineHeight: 1.4 }}>
              这本册子，<span style={{ color: gold }}>还没有</span>任何藏品。
            </h2>
            <div style={{ fontFamily: bFonts.latin, fontStyle: 'italic', fontSize: 14, color: bPalette.inkMute, marginTop: 18, maxWidth: 380, lineHeight: 1.8 }}>
              点击右下角「入 档」开始收藏。
            </div>
          </div>
        ) : filters.filteredEntries.length === 0 ? (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 80, textAlign: 'center' }}>
            <div style={{ fontFamily: bFonts.latin, fontStyle: 'italic', fontSize: 80, color: 'rgba(142,106,26,0.10)', lineHeight: 1, marginBottom: 24 }}>—</div>
            <div style={{ fontFamily: bFonts.mono, fontSize: 10, color: bPalette.inkMute, letterSpacing: '0.36em', marginBottom: 14 }}>ALBUM · 暂 无 结 果</div>
            <h2 style={{ margin: 0, fontFamily: bFonts.display, fontWeight: 500, fontSize: 28, color: bPalette.ink, letterSpacing: '0.06em', lineHeight: 1.4, maxWidth: 480 }}>
              这一卷里，<span style={{ color: gold }}>还没有</span><br />符合的藏品。
            </h2>
          </div>
        ) : (
          <EntryGrid
            entries={filters.filteredEntries}
            viewMode={filters.viewMode}
            pinnedIds={pinnedIds}
            onOpen={setOpenEntry}
            onTagClick={handleTagClick}
            onPin={handlePin}
          />
        )}

        {/* FAB */}
        <FabButton onClick={() => setCompose({ open: true, editing: null })} />

        {/* keyboard help hint */}
        <div style={{
          position: 'absolute', left: 24, bottom: 28,
          fontFamily: bFonts.mono, fontSize: 10, color: bPalette.inkMute,
          letterSpacing: '0.18em', padding: '4px 10px',
          border: `1px solid ${bPalette.rule}`,
        }}>⌘ N 入档</div>
      </main>

      {openEntry && (
        <DetailPanel
          entry={openEntry}
          allEntries={entries}
          position={openIdx >= 0
            ? `${String(openIdx + 1).padStart(2, '0')} / ${String(filters.filteredEntries.length).padStart(2, '0')}`
            : ''}
          hasPrev={openIdx > 0}
          hasNext={openIdx >= 0 && openIdx < filters.filteredEntries.length - 1}
          onClose={() => setOpenEntry(null)}
          onEdit={() => { setCompose({ open: true, editing: openEntry }); setOpenEntry(null) }}
          onDelete={async () => { await handleDelete(openEntry.id); setOpenEntry(null) }}
          onPin={handlePin}
          onTag={tag => { filters.setActiveTag(tag); setOpenEntry(null) }}
          onPrev={onPrev}
          onNext={onNext}
          onImageClick={setLightboxSrc}
        />
      )}

      <ComposePanel
        open={compose.open}
        editingEntry={compose.editing}
        totalEntries={entries.length}
        presets={presets}
        onSave={handleSave}
        onClose={() => setCompose({ open: false, editing: null })}
      />

      <Lightbox src={lightboxSrc} onClose={() => setLightboxSrc(null)} />
    </div>
  )
}

function FabButton({ onClick }: { onClick: () => void }) {
  const [hover, setHover] = useState(false)
  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        position: 'absolute', right: 48, bottom: 40,
        background: bPalette.ink, color: bPalette.paper,
        padding: '16px 28px',
        fontFamily: bFonts.display, fontSize: 13, letterSpacing: '0.24em',
        display: 'flex', alignItems: 'center', gap: 14,
        boxShadow: hover ? '0 26px 50px -14px rgba(34,29,18,0.6)' : '0 20px 40px -14px rgba(34,29,18,0.5)',
        cursor: 'pointer', zIndex: 5,
        transition: 'box-shadow .25s, transform .25s',
        transform: hover ? 'translateY(-2px)' : 'none',
      }}
    >
      <span style={{ width: 6, height: 6, background: gold, transform: 'rotate(45deg)', flexShrink: 0 }} />
      入  档
    </div>
  )
}
