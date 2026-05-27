import { describe, it, expect, vi, afterEach } from 'vitest'
import { renderHook, act, waitFor } from '@testing-library/react'
import { useEntries } from '../useEntries'
import type { Entry } from '@/lib/schema'

const now = Date.now()
const makeEntry = (overrides: Partial<Entry> = {}): Entry => ({
  id: 'e1', userId: 'u1', title: 'Title', content: 'Content',
  notes: null, tags: [], image: null, files: [], pinned: false,
  transit: false, kind: 'text', expiresAt: null, createdAt: now, updatedAt: now,
  ...overrides,
})

afterEach(() => { vi.restoreAllMocks() })

describe('useEntries', () => {
  it('初始状态：loading=true，entries 为空', () => {
    vi.spyOn(global, 'fetch').mockImplementation(() => new Promise(() => {}))
    const { result } = renderHook(() => useEntries())
    expect(result.current.loading).toBe(true)
    expect(result.current.entries).toEqual([])
    expect(result.current.error).toBeNull()
  })

  it('加载完成后 loading=false，entries 填充', async () => {
    const entry = makeEntry()
    vi.spyOn(global, 'fetch').mockResolvedValue({
      ok: true, json: async () => [entry],
    } as Response)

    const { result } = renderHook(() => useEntries())
    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.entries).toEqual([entry])
  })

  it('addEntry 调用 POST 并将新 entry 前置到列表', async () => {
    const existing = makeEntry({ id: 'e1' })
    const created = makeEntry({ id: 'e2', title: 'New' })

    vi.spyOn(global, 'fetch').mockImplementation(async (_url, init) => {
      const method = (init as RequestInit | undefined)?.method
      if (!method || method === 'GET') return { ok: true, json: async () => [existing] } as Response
      return { ok: true, status: 201, json: async () => created } as Response
    })

    const { result } = renderHook(() => useEntries())
    await waitFor(() => expect(result.current.loading).toBe(false))

    await act(async () => {
      await result.current.addEntry({
        title: 'New', content: '', notes: null, tags: [],
        image: null, files: [], pinned: false, transit: false, kind: 'text', expiresAt: null,
      })
    })

    expect(result.current.entries[0].id).toBe('e2')
    expect(result.current.entries[1].id).toBe('e1')
  })

  it('updateEntry 调用 PATCH 并替换列表中对应 entry', async () => {
    const original = makeEntry({ id: 'e1', title: 'Before' })
    const patched = makeEntry({ id: 'e1', title: 'After' })

    vi.spyOn(global, 'fetch').mockImplementation(async (_url, init) => {
      const method = (init as RequestInit | undefined)?.method
      if (!method || method === 'GET') return { ok: true, json: async () => [original] } as Response
      return { ok: true, json: async () => patched } as Response
    })

    const { result } = renderHook(() => useEntries())
    await waitFor(() => expect(result.current.loading).toBe(false))

    await act(async () => {
      await result.current.updateEntry('e1', { title: 'After' })
    })

    expect(result.current.entries.find(e => e.id === 'e1')?.title).toBe('After')
  })

  it('deleteEntry 调用 DELETE 并从列表移除该 entry', async () => {
    const entry = makeEntry({ id: 'e1' })

    vi.spyOn(global, 'fetch').mockImplementation(async (_url, init) => {
      const method = (init as RequestInit | undefined)?.method
      if (!method || method === 'GET') return { ok: true, json: async () => [entry] } as Response
      return { ok: true, json: async () => ({ ok: true }) } as Response
    })

    const { result } = renderHook(() => useEntries())
    await waitFor(() => expect(result.current.loading).toBe(false))

    await act(async () => {
      await result.current.deleteEntry('e1')
    })

    expect(result.current.entries).toHaveLength(0)
  })

  it('fetch 失败时 error 字段有值，entries 保持为空', async () => {
    vi.spyOn(global, 'fetch').mockRejectedValue(new Error('Network error'))
    const { result } = renderHook(() => useEntries())
    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.error).toBe('Network error')
    expect(result.current.entries).toEqual([])
  })
})
