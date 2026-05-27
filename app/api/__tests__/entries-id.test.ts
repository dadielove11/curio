import { describe, it, expect, vi, beforeEach } from 'vitest'
import { NextRequest } from 'next/server'

vi.mock('server-only', () => ({}))
vi.mock('@/lib/auth', () => ({ auth: { api: { getSession: vi.fn() } } }))
vi.mock('@/lib/db', () => ({
  db: {
    update: vi.fn(),
    delete: vi.fn(),
  },
}))

import { PATCH, DELETE } from '../entries/[id]/route'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import type { Entry } from '@/lib/schema'

// ─── helpers ────────────────────────────────────────────────────────────────

const SESSION = { user: { id: 'u1' } }

function makeEntry(overrides: Partial<Entry> = {}): Entry {
  const now = Date.now()
  return {
    id: 'e1', userId: 'u1', title: 'Before', content: 'Content',
    notes: null, tags: [], image: null, files: [], pinned: false,
    transit: false, kind: 'text', expiresAt: null, createdAt: now, updatedAt: now,
    ...overrides,
  }
}

function routeParams(id: string) {
  return { params: Promise.resolve({ id }) }
}

function patchReq(id: string, body: unknown) {
  return new NextRequest(`http://localhost/api/entries/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}

function deleteReq(id: string) {
  return new NextRequest(`http://localhost/api/entries/${id}`, { method: 'DELETE' })
}

function stubUpdate(returnedEntry: Entry | null) {
  vi.mocked(db.update).mockReturnValue({
    set: vi.fn().mockReturnValue({
      where: vi.fn().mockReturnValue({
        returning: vi.fn().mockResolvedValue(returnedEntry ? [returnedEntry] : []),
      }),
    }),
  } as any)
}

function stubDelete(returnedEntry: Entry | null) {
  vi.mocked(db.delete).mockReturnValue({
    where: vi.fn().mockReturnValue({
      returning: vi.fn().mockResolvedValue(returnedEntry ? [returnedEntry] : []),
    }),
  } as any)
}

// ─── tests ──────────────────────────────────────────────────────────────────

beforeEach(() => { vi.clearAllMocks() })

describe('PATCH /api/entries/[id]', () => {
  it('200 — 有效 patch 返回更新后的 entry', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue(SESSION as any)
    const updated = makeEntry({ title: 'After' })
    stubUpdate(updated)

    const res = await PATCH(patchReq('e1', { title: 'After' }), routeParams('e1'))
    const data = await res.json()

    expect(res.status).toBe(200)
    expect(data.title).toBe('After')
  })

  it('200 — transit=true 时服务端自动设置 expiresAt（不接受客户端传入）', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue(SESSION as any)
    const now = Date.now()
    const updated = makeEntry({ transit: true, expiresAt: now + 7 * 24 * 60 * 60 * 1000 })

    const setSpy = vi.fn().mockReturnValue({
      where: vi.fn().mockReturnValue({
        returning: vi.fn().mockResolvedValue([updated]),
      }),
    })
    vi.mocked(db.update).mockReturnValue({ set: setSpy } as any)

    await PATCH(patchReq('e1', { transit: true }), routeParams('e1'))

    // set() 第一个参数应包含服务端计算的 expiresAt
    const setArg = setSpy.mock.calls[0][0] as Record<string, unknown>
    expect(setArg.expiresAt).toBeGreaterThan(now)
  })

  it('200 — transit=false 时 expiresAt 被清为 null', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue(SESSION as any)

    const setSpy = vi.fn().mockReturnValue({
      where: vi.fn().mockReturnValue({
        returning: vi.fn().mockResolvedValue([makeEntry()]),
      }),
    })
    vi.mocked(db.update).mockReturnValue({ set: setSpy } as any)

    await PATCH(patchReq('e1', { transit: false }), routeParams('e1'))

    const setArg = setSpy.mock.calls[0][0] as Record<string, unknown>
    expect(setArg.expiresAt).toBeNull()
  })

  it('400 — 非法字段类型时返回错误', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue(SESSION as any)

    const res = await PATCH(patchReq('e1', { pinned: 'yes' }), routeParams('e1'))
    const data = await res.json()

    expect(res.status).toBe(400)
    expect(data.error).toMatch(/pinned/)
  })

  it('400 — body 不是合法 JSON 时拒绝', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue(SESSION as any)

    const req = new NextRequest('http://localhost/api/entries/e1', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: '{bad',
    })
    const res = await PATCH(req, routeParams('e1'))
    const data = await res.json()

    expect(res.status).toBe(400)
    expect(data.error).toMatch(/JSON/i)
  })

  it('401 — 未登录时返回 Unauthorized', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue(null)

    const res = await PATCH(patchReq('e1', { title: 'x' }), routeParams('e1'))
    const data = await res.json()

    expect(res.status).toBe(401)
    expect(data.error).toBe('Unauthorized')
  })

  it('404 — entry 不存在或不属于当前用户时返回 Not Found', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue(SESSION as any)
    stubUpdate(null)

    const res = await PATCH(patchReq('no-such', { title: 'x' }), routeParams('no-such'))
    const data = await res.json()

    expect(res.status).toBe(404)
    expect(data.error).toBe('Not found')
  })
})

describe('DELETE /api/entries/[id]', () => {
  it('200 — 删除成功返回 { ok: true }', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue(SESSION as any)
    stubDelete(makeEntry())

    const res = await DELETE(deleteReq('e1'), routeParams('e1'))
    const data = await res.json()

    expect(res.status).toBe(200)
    expect(data.ok).toBe(true)
  })

  it('401 — 未登录时返回 Unauthorized', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue(null)

    const res = await DELETE(deleteReq('e1'), routeParams('e1'))
    const data = await res.json()

    expect(res.status).toBe(401)
    expect(data.error).toBe('Unauthorized')
  })

  it('404 — entry 不存在或不属于当前用户时返回 Not Found', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue(SESSION as any)
    stubDelete(null)

    const res = await DELETE(deleteReq('no-such'), routeParams('no-such'))
    const data = await res.json()

    expect(res.status).toBe(404)
    expect(data.error).toBe('Not found')
  })
})
