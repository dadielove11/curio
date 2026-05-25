import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { entries } from '@/lib/schema'
import { and, eq, isNotNull, lt } from 'drizzle-orm'
import { nanoid } from 'nanoid'

async function requireSession(request: NextRequest) {
  const session = await auth.api.getSession({ headers: request.headers })
  return session ?? null
}

export async function GET(request: NextRequest) {
  const session = await requireSession(request)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const userId = session.user.id

  // Clean up expired transit entries (bigint ms timestamps, compared with Date.now())
  await db.delete(entries).where(
    and(
      eq(entries.userId, userId),
      eq(entries.transit, true),
      isNotNull(entries.expiresAt),
      lt(entries.expiresAt, Date.now()),
    )
  )

  const rows = await db.query.entries.findMany({
    where: eq(entries.userId, userId),
    orderBy: (e, { desc }) => [desc(e.pinned), desc(e.updatedAt)],
  })

  return NextResponse.json(rows)
}

export async function POST(request: NextRequest) {
  const session = await requireSession(request)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const userId = session.user.id

  const body = await request.json()
  const now = Date.now()

  // Validate file sizes (500 KB limit) — measure actual bytes from base64, not client-reported size
  const files = body.files ?? []
  for (const f of files) {
    const actualSize = f.data ? Math.ceil((f.data.length * 3) / 4) : f.size
    if (actualSize > 500 * 1024) {
      return NextResponse.json({ error: `文件 ${f.name} 超过 500 KB 限制` }, { status: 400 })
    }
  }

  const newEntry = {
    id: nanoid(),
    userId,
    title: body.title ?? null,
    content: body.content ?? '',
    notes: body.notes ?? null,
    tags: body.tags ?? [],
    image: body.image ?? null,
    files,
    pinned: body.pinned ?? false,
    transit: body.transit ?? false,
    expiresAt: body.transit ? now + 7 * 24 * 60 * 60 * 1000 : null,
    createdAt: now,
    updatedAt: now,
  }

  const [created] = await db.insert(entries).values(newEntry).returning()
  return NextResponse.json(created, { status: 201 })
}
