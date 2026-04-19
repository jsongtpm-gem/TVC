import { NextRequest, NextResponse } from 'next/server'
import { getDb } from '@/db'
import { isAdminRequest, unauthorizedResponse } from '@/lib/auth'

export async function GET() {
  const rows = getDb().prepare('SELECT * FROM board_members ORDER BY sort_order ASC, id ASC').all()
  return NextResponse.json(rows)
}

export async function POST(req: NextRequest) {
  if (!isAdminRequest(req)) return unauthorizedResponse()
  const { name, role, bio, sort_order } = await req.json()
  if (!name) return NextResponse.json({ error: 'name required' }, { status: 400 })

  const result = getDb().prepare(
    'INSERT INTO board_members (name, role, bio, sort_order, photo) VALUES (?, ?, ?, ?, NULL)'
  ).run(name, role ?? null, bio ?? null, sort_order ?? 0)

  return NextResponse.json({ id: result.lastInsertRowid }, { status: 201 })
}
