import type { Entry } from '@/lib/schema'
import { EntryCard } from './EntryCard'
import type { ViewMode } from '@/hooks/useFilters'

type Props = {
  entries: Entry[]
  bulkMode: boolean
  selectedIds: Set<string>
  viewMode: ViewMode
  onSelect: (id: string) => void
  onEdit: (entry: Entry) => void
  onDelete: (id: string) => void
  onPin: (entry: Entry) => void
  onTagClick: (tag: string) => void
  onImageClick: (src: string) => void
}

export function EntryGrid({ entries, bulkMode, selectedIds, viewMode, ...handlers }: Props) {
  return (
    <div className={`entries${viewMode === 'grid' ? ' grid-mode' : ''}`}>
      {entries.map(entry => (
        <EntryCard
          key={entry.id}
          entry={entry}
          bulkMode={bulkMode}
          selected={selectedIds.has(entry.id)}
          {...handlers}
        />
      ))}
    </div>
  )
}
