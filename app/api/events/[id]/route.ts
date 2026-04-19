import { NextRequest, NextResponse } from 'next/server'
import { getDb } from '@/db'
import { isAdminRequest, unauthorizedResponse } from '@/lib/auth'

interface Props { params: { id: string } }

export async function GET(_: NextRequest, { params }: Props) {
  const row = getDb().prepare('SELECT * FROM events WHERE id = ?').get(params.id)
  if (!row) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json(row)
}

export async function PUT(req: NextRequest, { params }: Props) {
  if (!isAdminRequest(req)) return unauthorizedResponse()
  const { title, date, time, location, description, is_upcoming } = await req.json()

  getDb().prepare(
    'UPDATE events SET title=?, date=?, time=?, location=?, description=?, is_upcoming=? WHERE id=?'
  ).run(title, date, time ?? null, location ?? null, description ?? null, is_upcoming ? 1 : 0, params.id)

  return NextResponse.json({ ok: true })
}

export async function DELETE(req: NextRequest, { params }: Props) {
  if (!isAdminRequest(req)) return unauthorizedResponse()
  getDb().prepare('DELETE FROM events WHERE id = ?').run(params.id)
  return NextResponse.json({ ok: true })
}
