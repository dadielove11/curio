import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { entries } from '@/lib/schema'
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

  const body = await request.json()

  // Whitelist: only allow updating these fields to prevent arbitrary column writes
  // expiresAt is intentionally excluded — it is derived server-side from transit
  const ALLOWED = new Set(['title', 'content', 'notes', 'tags', 'image', 'files', 'pinned', 'transit'])
  const patch: Record<string, unknown> = {}
  for (const key of Object.keys(body)) {
    if (ALLOWED.has(key)) patch[key] = body[key]
  }

  // Validate file sizes — measure actual bytes from base64, not client-reported size
  if (Array.isArray(patch.files)) {
    for (const f of patch.files as Array<{ name: string; size: number; data?: string }>) {
      const actualSize = f.data ? Math.ceil((f.data.length * 3) / 4) : f.size
      if (actualSize > 500 * 1024) {
        return NextResponse.json({ error: `文件 ${f.name} 超过 500 KB 限制` }, { status: 400 })
      }
    }
  }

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
