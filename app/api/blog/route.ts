import { NextRequest, NextResponse } from 'next/server'
import { getDb } from '@/db'
import { isAdminRequest, unauthorizedResponse } from '@/lib/auth'

export async function GET() {
  const rows = getDb().prepare('SELECT * FROM blog_posts ORDER BY published_at DESC').all()
  return NextResponse.json(rows)
}

export async function POST(req: NextRequest) {
  if (!isAdminRequest(req)) return unauthorizedResponse()
  const { title, slug, category, excerpt, body, is_published, published_at } = await req.json()
  if (!title || !slug) return NextResponse.json({ error: 'title and slug required' }, { status: 400 })

  const result = getDb().prepare(
    `INSERT INTO blog_posts (title, slug, category, excerpt, body, is_published, published_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(title, slug, category ?? null, excerpt ?? null, body ?? null, is_published ? 1 : 1,
        published_at ?? new Date().toISOString().split('T')[0])

  return NextResponse.json({ id: result.lastInsertRowid }, { status: 201 })
}
