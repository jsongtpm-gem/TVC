import { NextRequest, NextResponse } from 'next/server'
import { getDb } from '@/db'
import { isAdminRequest, unauthorizedResponse } from '@/lib/auth'

// GET /api/content?page=home
export async function GET(req: NextRequest) {
  const page = req.nextUrl.searchParams.get('page')
  if (!page) return NextResponse.json({ error: 'page param required' }, { status: 400 })

  const rows = getDb()
    .prepare('SELECT section, value FROM content WHERE page = ?')
    .all(page) as { section: string; value: string }[]

  return NextResponse.json(Object.fromEntries(rows.map(r => [r.section, r.value ?? ''])))
}

// POST /api/content  body: { page, section, value }
export async function POST(req: NextRequest) {
  if (!isAdminRequest(req)) return unauthorizedResponse()

  const { page, section, value } = await req.json()
  if (!page || !section) return NextResponse.json({ error: 'page and section required' }, { status: 400 })

  getDb().prepare(
    'INSERT INTO content (page, section, value) VALUES (?, ?, ?) ON CONFLICT(page, section) DO UPDATE SET value = excluded.value'
  ).run(page, section, value ?? '')

  return NextResponse.json({ ok: true })
}
