import { pgTable, text, boolean, bigint, jsonb, index } from 'drizzle-orm/pg-core'

export type FileAttachment = {
  id: string
  name: string
  type: string
  size: number
  data: string  // base64
}

export const entries = pgTable('entries', {
  id:        text('id').primaryKey(),
  // MVP: no FK — Better Auth manages its own user table. FK can be added after auth schema is generated.
  userId:    text('user_id').notNull(),
  title:     text('title'),
  content:   text('content').notNull().default(''),
  notes:     text('notes'),
  tags:      text('tags').array().notNull().default([]),
  image:     text('image'),
  files:     jsonb('files').$type<FileAttachment[]>().notNull().default([]),
  pinned:    boolean('pinned').notNull().default(false),
  transit:   boolean('transit').notNull().default(false),
  kind:      text('kind').notNull().default('text'),
  expiresAt: bigint('expires_at', { mode: 'number' }),
  createdAt: bigint('created_at', { mode: 'number' }).notNull(),
  updatedAt: bigint('updated_at', { mode: 'number' }).notNull(),
}, (t) => [
  index('entries_user_updated_idx').on(t.userId, t.updatedAt),
  index('entries_user_pinned_updated_idx').on(t.userId, t.pinned, t.updatedAt),
])

export const userPresets = pgTable('user_presets', {
  userId:  text('user_id').primaryKey(),
  presets: text('presets').array().notNull().default([]),
})

export type Entry = typeof entries.$inferSelect
export type NewEntry = typeof entries.$inferInsert
