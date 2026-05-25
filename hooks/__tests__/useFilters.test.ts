import { describe, it, expect } from 'vitest'
import { filterEntries } from '../useFilters'
import type { Entry } from '@/lib/schema'

const now = Date.now()
const base: Entry = {
  id: '1', userId: 'u1', title: 'Test', content: 'hello world', notes: null,
  tags: ['ai', 'tools'], image: null, files: [], pinned: false, transit: false,
  expiresAt: null, createdAt: now, updatedAt: now,
}

describe('filterEntries', () => {
  it('空查询返回全部', () => {
    expect(filterEntries([base], '', 'all', null)).toHaveLength(1)
  })
  it('按 title 搜索', () => {
    expect(filterEntries([base], 'test', 'all', null)).toHaveLength(1)
    expect(filterEntries([base], 'xyz', 'all', null)).toHaveLength(0)
  })
  it('按 content 搜索', () => {
    expect(filterEntries([base], 'hello', 'all', null)).toHaveLength(1)
  })
  it('quickFilter pinned 只返回置顶', () => {
    const pinned = { ...base, id: '2', pinned: true }
    const result = filterEntries([base, pinned], '', 'pinned', null)
    expect(result).toHaveLength(1)
    expect(result[0].id).toBe('2')
  })
  it('quickFilter images 只返回有图片', () => {
    const withImg = { ...base, id: '3', image: 'data:image/jpeg;base64,...' }
    expect(filterEntries([base, withImg], '', 'images', null)).toHaveLength(1)
  })
  it('按 activeTag 过滤', () => {
    expect(filterEntries([base], '', 'all', 'ai')).toHaveLength(1)
    expect(filterEntries([base], '', 'all', 'other')).toHaveLength(0)
  })
  it('搜索词和 activeTag 叠加 AND', () => {
    expect(filterEntries([base], 'hello', 'all', 'ai')).toHaveLength(1)
    expect(filterEntries([base], 'hello', 'all', 'other')).toHaveLength(0)
  })
})
