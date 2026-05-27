import { describe, it, expect, vi, beforeEach } from 'vitest'
import { NextRequest } from 'next/server'

vi.mock('server-only', () => ({}))
vi.mock('@/lib/auth', () => ({ auth: { api: { getSession: vi.fn() } } }))
vi.mock('@/lib/db', () => ({
  db: {
    insert: vi.fn(),
    query: { userPresets: { findFirst: vi.fn() } },
  },
}))

import { GET, PUT } from '../presets/route'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'

// ─── helpers ────────────────────────────────────────────────────────────────

const SESSION = { user: { id: 'u1' } }
const DEFAULT_PRESETS = ['prompt', '工具', '技巧', '链接', '教程', 'API', '快捷键', '工作', '学习']

function getReq() {
  return new NextRequest('http://localhost/api/presets', { method: 'GET' })
}

function putReq(body: unknown) {
  return new NextRequest('http://localhost/api/presets', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}

function stubInsertOk() {
  vi.mocked(db.insert).mockReturnValue({
    values: vi.fn().mockReturnValue({
      onConflictDoUpdate: vi.fn().mockResolvedValue(undefined),
    }),
  } as any)
}

// ─── tests ──────────────────────────────────────────────────────────────────

beforeEach(() => { vi.clearAllMocks() })

describe('GET /api/presets', () => {
  it('200 — 返回用户已保存的 presets', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue(SESSION as any)
    vi.mocked(db.query.userPresets.findFirst).mockResolvedValue({
      userId: 'u1', presets: ['tag-a', 'tag-b'],
    } as any)

    const res = await GET(getReq())
    const data = await res.json()

    expect(res.status).toBe(200)
    expect(data).toEqual(['tag-a', 'tag-b'])
  })

  it('200 — 用户无记录时返回内置默认 presets', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue(SESSION as any)
    vi.mocked(db.query.userPresets.findFirst).mockResolvedValue(undefined)

    const res = await GET(getReq())
    const data = await res.json()

    expect(res.status).toBe(200)
    expect(data).toEqual(DEFAULT_PRESETS)
  })

  it('401 — 未登录时返回 Unauthorized', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue(null)

    const res = await GET(getReq())
    const data = await res.json()

    expect(res.status).toBe(401)
    expect(data.error).toBe('Unauthorized')
  })
})

describe('PUT /api/presets', () => {
  it('200 — 有效字符串数组时保存并返回 ok', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue(SESSION as any)
    stubInsertOk()

    const res = await PUT(putReq({ presets: ['ai', 'tools'] }))
    const data = await res.json()

    expect(res.status).toBe(200)
    expect(data.ok).toBe(true)
  })

  it('200 — 超过 50 条时截断为 50 条后保存', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue(SESSION as any)

    const valuesSpy = vi.fn().mockReturnValue({
      onConflictDoUpdate: vi.fn().mockResolvedValue(undefined),
    })
    vi.mocked(db.insert).mockReturnValue({ values: valuesSpy } as any)

    const bigList = Array.from({ length: 60 }, (_, i) => `tag-${i}`)
    await PUT(putReq({ presets: bigList }))

    const saved = valuesSpy.mock.calls[0][0].presets as string[]
    expect(saved.length).toBeLessThanOrEqual(50)
  })

  it('400 — presets 为非数组时拒绝', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue(SESSION as any)

    const res = await PUT(putReq({ presets: 'not-an-array' }))
    const data = await res.json()

    expect(res.status).toBe(400)
    expect(data.error).toMatch(/string array/)
  })

  it('400 — presets 包含非字符串元素时拒绝', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue(SESSION as any)

    const res = await PUT(putReq({ presets: ['ok', 42, null] }))
    const data = await res.json()

    expect(res.status).toBe(400)
    expect(data.error).toMatch(/string array/)
  })

  it('400 — body 不是合法 JSON 时拒绝', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue(SESSION as any)

    const req = new NextRequest('http://localhost/api/presets', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: '{broken',
    })
    const res = await PUT(req)
    const data = await res.json()

    expect(res.status).toBe(400)
    expect(data.error).toMatch(/JSON/i)
  })

  it('401 — 未登录时返回 Unauthorized', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue(null)

    const res = await PUT(putReq({ presets: ['x'] }))
    const data = await res.json()

    expect(res.status).toBe(401)
    expect(data.error).toBe('Unauthorized')
  })
})
