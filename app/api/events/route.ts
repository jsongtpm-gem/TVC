import { NextRequest, NextResponse } from 'next/server'
import { getDb } from '@/db'
import { isAdminRequest, unauthorizedResponse } from '@/lib/auth'

export async function GET(req: NextRequest) {
  const upcoming = req.nextUrl.searchParams.get('upcoming')
  let rows
  if (upcoming === '1') {
    rows = getDb().prepare('SELECT * FROM events WHERE is_upcoming = 1 ORDER BY date ASC').all()
  } else if (upcoming === '0') {
    rows = getDb().prepare('SELECT * FROM events WHERE is_upcoming = 0 ORDER BY date DESC').all()
  } else {
    rows = getDb().prepare('SELECT * FROM events ORDER BY date DESC').all()
  }
  return NextResponse.json(rows)
}

export async function POST(req: NextRequest) {
  if (!isAdminRequest(req)) return unauthorizedResponse()
  const { title, date, time, location, description, is_upcoming } = await req.json()
  if (!title || !date) return NextResponse.json({ error: 'title and date required' }, { status: 400 })

  const result = getDb().prepare(
    'INSERT INTO events (title, date, time, location, description, is_upcoming) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(title, date, time ?? null, location ?? null, description ?? null, is_upcoming ? 1 : 0)

  return NextResponse.json({ id: result.lastInsertRowid }, { status: 201 })
}
