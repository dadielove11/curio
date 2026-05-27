import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { entries } from '@/lib/schema'
import { parseCreateEntryInput } from '@/lib/entry-input'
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

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const parsed = parseCreateEntryInput(body)
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 })

  const input = parsed.value
  const now = Date.now()

  const newEntry = {
    id: nanoid(),
    userId,
    title: input.title,
    content: input.content,
    notes: input.notes,
    tags: input.tags,
    image: input.image,
    files: input.files,
    pinned: input.pinned,
    transit: input.transit,
    kind: input.kind,
    expiresAt: input.transit ? now + 7 * 24 * 60 * 60 * 1000 : null,
    createdAt: now,
    updatedAt: now,
  }

  const [created] = await db.insert(entries).values(newEntry).returning()
  return NextResponse.json(created, { status: 201 })
}
