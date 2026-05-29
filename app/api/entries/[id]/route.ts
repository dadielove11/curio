import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { entries } from '@/lib/schema'
import { parsePatchEntryInput } from '@/lib/entry-input'
import { and, eq } from 'drizzle-orm'

async function requireSession(request: NextRequest) {
  const session = await auth.api.getSession({ headers: request.headers })
  return session ?? null
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await requireSession(request)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const userId = session.user.id
  const { id } = await params

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const parsed = parsePatchEntryInput(body)
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 })

  const patch: Record<string, unknown> = parsed.value

  // Derive expiresAt server-side whenever transit changes
  if ('transit' in patch) {
    patch.expiresAt = patch.transit ? Date.now() + 7 * 24 * 60 * 60 * 1000 : null
  }

  const [updated] = await db
    .update(entries)
    .set({ ...patch, updatedAt: Date.now() })
    .where(and(eq(entries.id, id), eq(entries.userId, userId)))
    .returning()

  if (!updated) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json(updated)
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await requireSession(request)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const userId = session.user.id
  const { id } = await params

  const [deleted] = await db
    .delete(entries)
    .where(and(eq(entries.id, id), eq(entries.userId, userId)))
    .returning()

  if (!deleted) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json({ ok: true })
}
