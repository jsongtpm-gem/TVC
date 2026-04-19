import { NextRequest, NextResponse } from 'next/server'
import { getDb } from '@/db'
import { isAdminRequest, unauthorizedResponse } from '@/lib/auth'

interface Props { params: { id: string } }

export async function GET(_: NextRequest, { params }: Props) {
  const row = getDb().prepare('SELECT * FROM blog_posts WHERE id = ?').get(params.id)
  if (!row) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json(row)
}

export async function PUT(req: NextRequest, { params }: Props) {
  if (!isAdminRequest(req)) return unauthorizedResponse()
  const { title, slug, category, excerpt, body, is_published, published_at } = await req.json()

  getDb().prepare(
    `UPDATE blog_posts SET title=?, slug=?, category=?, excerpt=?, body=?, is_published=?, published_at=? WHERE id=?`
  ).run(title, slug, category ?? null, excerpt ?? null, body ?? null, is_published ? 1 : 0,
        published_at, params.id)

  return NextResponse.json({ ok: true })
}

export async function DELETE(req: NextRequest, { params }: Props) {
  if (!isAdminRequest(req)) return unauthorizedResponse()
  getDb().prepare('DELETE FROM blog_posts WHERE id = ?').run(params.id)
  return NextResponse.json({ ok: true })
}
