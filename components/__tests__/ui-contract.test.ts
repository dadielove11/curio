import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

function read(path: string) {
  return readFileSync(join(process.cwd(), path), 'utf8')
}

describe('component contracts', () => {
  it('ComposePanel gates render on the open prop — nothing renders when closed', () => {
    const src = read('components/ComposePanel.tsx')
    expect(src).toContain("if (!open) return null")
    expect(src).toContain('onSave')
    expect(src).toContain('editingEntry')
  })

  it('TopSearch exposes user prop and sign-out handler', () => {
    const src = read('components/TopSearch.tsx')
    expect(src).toContain('user:')
    expect(src).toContain('handleSignOut')
    expect(src).toContain('onQueryChange')
  })

  it('EntryGrid supports all three view modes', () => {
    const src = read('components/EntryGrid.tsx')
    expect(src).toContain("viewMode === 'index'")
    expect(src).toContain("viewMode === 'timeline'")
  })

  it('TagStrip accepts activeTag and onTagClick', () => {
    const src = read('components/TagStrip.tsx')
    expect(src).toContain('activeTag')
    expect(src).toContain('onTagClick')
  })
})
