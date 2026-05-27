import { describe, it, expect, vi, beforeEach } from 'vitest'
import { NextRequest } from 'next/server'

vi.mock('server-only', () => ({}))
vi.mock('@/lib/auth', () => ({ auth: { api: { getSession: vi.fn() } } }))
vi.mock('@/lib/db', () => ({
  db: {
    delete: vi.fn(),
    insert: vi.fn(),
    query: { entries: { findMany: vi.fn() } },
  },
}))

import { GET, POST } from '../entries/route'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import type { Entry } from '@/lib/schema'

// ─── helpers ────────────────────────────────────────────────────────────────

const SESSION = { user: { id: 'u1' } }

function makeEntry(overrides: Partial<Entry> = {}): Entry {
  const now = Date.now()
  return {
    id: 'e1', userId: 'u1', title: 'Test', content: 'Content',
    notes: null, tags: [], image: null, files: [], pinned: false,
    transit: false, kind: 'text', expiresAt: null, createdAt: now, updatedAt: now,
    ...overrides,
  }
}

function getReq() {
  return new NextRequest('http://localhost/api/entries', { method: 'GET' })
}

function postReq(body: unknown) {
  return new NextRequest('http://localhost/api/entries', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}

// Stub the cleanup delete (GET calls db.delete().where() with no .returning())
function stubDeleteCleanup() {
  vi.mocked(db.delete).mockReturnValue({
    where: vi.fn().mockResolvedValue(undefined),
  } as any)
}

// ─── tests ──────────────────────────────────────────────────────────────────

beforeEach(() => { vi.clearAllMocks() })

describe('GET /api/entries', () => {
  it('200 — 已登录时返回当前用户的 entries', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue(SESSION as any)
    stubDeleteCleanup()
    const entry = makeEntry()
    vi.mocked(db.query.entries.findMany).mockResolvedValue([entry])

    const res = await GET(getReq())
    const data = await res.json()

    expect(res.status).toBe(200)
    expect(data).toHaveLength(1)
    expect(data[0].id).toBe('e1')
  })

  it('200 — 过期中转条目在返回前被清理（delete 被调用）', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue(SESSION as any)
    const deleteSpy = vi.fn().mockResolvedValue(undefined)
    vi.mocked(db.delete).mockReturnValue({ where: deleteSpy } as any)
    vi.mocked(db.query.entries.findMany).mockResolvedValue([])

    await GET(getReq())

    expect(db.delete).toHaveBeenCalledOnce()
    expect(deleteSpy).toHaveBeenCalledOnce()
  })

  it('401 — 未登录时返回 Unauthorized', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue(null)

    const res = await GET(getReq())
    const data = await res.json()

    expect(res.status).toBe(401)
    expect(data.error).toBe('Unauthorized')
  })
})

describe('POST /api/entries', () => {
  it('201 — 有效请求体时创建并返回 entry', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue(SESSION as any)
    const created = makeEntry({ id: 'e-new' })
    vi.mocked(db.insert).mockReturnValue({
      values: vi.fn().mockReturnValue({
        returning: vi.fn().mockResolvedValue([created]),
      }),
    } as any)

    const res = await POST(postReq({ content: 'hello', tags: ['ai'], pinned: false, transit: false }))
    const data = await res.json()

    expect(res.status).toBe(201)
    expect(data.id).toBe('e-new')
  })

  it('400 — tags 含非字符串时拒绝', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue(SESSION as any)

    const res = await POST(postReq({ content: 'x', tags: ['ok', 42] }))
    const data = await res.json()

    expect(res.status).toBe(400)
    expect(data.error).toMatch(/tags/)
  })

  it('400 — image 超过大小限制时拒绝', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue(SESSION as any)

    const res = await POST(postReq({ content: 'x', image: 'a'.repeat(700_001) }))
    const data = await res.json()

    expect(res.status).toBe(400)
    expect(data.error).toMatch(/image/)
  })

  it('400 — tags 超过 20 条时拒绝', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue(SESSION as any)

    const res = await POST(postReq({ content: 'x', tags: Array.from({ length: 21 }, (_, i) => `tag${i}`) }))
    const data = await res.json()

    expect(res.status).toBe(400)
    expect(data.error).toMatch(/tags/)
  })

  it('400 — body 不是合法 JSON 时拒绝', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue(SESSION as any)

    const req = new NextRequest('http://localhost/api/entries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{invalid json',
    })
    const res = await POST(req)
    const data = await res.json()

    expect(res.status).toBe(400)
    expect(data.error).toMatch(/JSON/i)
  })

  it('401 — 未登录时返回 Unauthorized', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue(null)

    const res = await POST(postReq({ content: 'x' }))
    const data = await res.json()

    expect(res.status).toBe(401)
    expect(data.error).toBe('Unauthorized')
  })
})
