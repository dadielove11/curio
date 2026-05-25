'use client'
import { renderMd } from '@/lib/renderMd'
import type { Entry, FileAttachment } from '@/lib/schema'

type Props = {
  entry: Entry
  bulkMode: boolean
  selected: boolean
  onSelect: (id: string) => void
  onEdit: (entry: Entry) => void
  onDelete: (id: string) => void
  onPin: (entry: Entry) => void
  onTagClick: (tag: string) => void
  onImageClick: (src: string) => void
}

function formatFileSize(bytes: number) {
  return bytes < 1024 ? `${bytes}B` : `${(bytes / 1024).toFixed(0)}KB`
}

function TransitBadge({ entry }: { entry: Entry }) {
  if (!entry.transit || !entry.expiresAt) return null
  const rem = entry.expiresAt - Date.now()
  if (rem <= 0) return null
  const days = Math.floor(rem / 86_400_000)
  const hours = Math.floor(rem / 3_600_000)
  const urgent = rem < 172_800_000
  const label = days >= 2 ? `${days}天后删` : `${hours}小时后删`
  return <span className={`transit-badge${urgent ? ' urgent' : ''}`}>⏱ {label}</span>
}

export function EntryCard({
  entry, bulkMode, selected, onSelect, onEdit, onDelete, onPin, onTagClick, onImageClick,
}: Props) {
  const d = new Date(entry.updatedAt).toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' })

  return (
    <div
      className={`entry${entry.pinned ? ' pinned' : ''}${selected ? ' selected' : ''}`}
      onClick={bulkMode ? () => onSelect(entry.id) : undefined}
    >
      {bulkMode && (
        <input
          type="checkbox"
          className="bulk-check"
          checked={selected}
          onChange={() => onSelect(entry.id)}
          onClick={e => e.stopPropagation()}
        />
      )}
      <TransitBadge entry={entry} />
      {entry.image && (
        <img
          className="entry-image"
          src={entry.image}
          alt=""
          onClick={e => { e.stopPropagation(); onImageClick(entry.image!) }}
        />
      )}
      <div className="entry-body">
        {entry.title && <div className="entry-title">{entry.title}</div>}
        <div
          className="entry-content"
          dangerouslySetInnerHTML={{ __html: renderMd(entry.content) }}
        />
        {entry.notes && <div className="entry-notes">{entry.notes}</div>}
        {entry.files.length > 0 && (
          <div className="entry-files">
            {entry.files.map((f: FileAttachment) => (
              <span key={f.id} className="file-chip" title={f.name}>
                📎 <span className="file-chip-name">{f.name}</span>
                <span style={{ fontSize: 9, color: 'var(--ink-4)', marginLeft: 3 }}>
                  {formatFileSize(f.size)}
                </span>
              </span>
            ))}
          </div>
        )}
        <div className="entry-tags">
          {entry.tags.map(tag => (
            <span
              key={tag}
              className="tag-chip"
              onClick={e => { e.stopPropagation(); onTagClick(tag) }}
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
      {!bulkMode && (
        <div className="entry-meta">
          <span className="entry-date">{d}</span>
          <div className="entry-actions">
            <button onClick={e => { e.stopPropagation(); onPin(entry) }}>
              {entry.pinned ? '★' : '☆'}
            </button>
            <button onClick={e => { e.stopPropagation(); onEdit(entry) }}>编辑</button>
            <button
              className="danger-btn"
              onClick={e => { e.stopPropagation(); onDelete(entry.id) }}
            >
              删除
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
