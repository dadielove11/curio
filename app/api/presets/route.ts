import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { userPresets } from '@/lib/schema'
import { eq } from 'drizzle-orm'

const DEFAULT_PRESETS = ['prompt', '工具', '技巧', '链接', '教程', 'API', '快捷键', '工作', '学习']

async function requireSession(request: NextRequest) {
  const session = await auth.api.getSession({ headers: request.headers })
  return session ?? null
}

export async function GET(request: NextRequest) {
  const session = await requireSession(request)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const userId = session.user.id

  const row = await db.query.userPresets.findFirst({
    where: eq(userPresets.userId, userId),
  })
  return NextResponse.json(row?.presets ?? DEFAULT_PRESETS)
}

export async function PUT(request: NextRequest) {
  const session = await requireSession(request)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const userId = session.user.id

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  if (
    !body ||
    typeof body !== 'object' ||
    !Array.isArray((body as Record<string, unknown>).presets) ||
    ((body as Record<string, unknown>).presets as unknown[]).some(p => typeof p !== 'string')
  ) {
    return NextResponse.json({ error: 'presets must be a string array' }, { status: 400 })
  }

  const presets = ((body as Record<string, unknown>).presets as string[])
    .map(s => s.trim())
    .filter(Boolean)
    .slice(0, 50)

  await db
    .insert(userPresets)
    .values({ userId, presets })
    .onConflictDoUpdate({ target: userPresets.userId, set: { presets } })

  return NextResponse.json({ ok: true })
}
