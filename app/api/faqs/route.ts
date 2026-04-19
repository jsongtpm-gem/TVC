import { NextRequest, NextResponse } from 'next/server'
import { getDb } from '@/db'
import { isAdminRequest, unauthorizedResponse } from '@/lib/auth'

export async function GET() {
  const rows = getDb().prepare('SELECT * FROM faqs ORDER BY sort_order ASC, id ASC').all()
  return NextResponse.json(rows)
}

export async function POST(req: NextRequest) {
  if (!isAdminRequest(req)) return unauthorizedResponse()
  const { question, answer, sort_order } = await req.json()
  if (!question) return NextResponse.json({ error: 'question required' }, { status: 400 })

  const result = getDb().prepare(
    'INSERT INTO faqs (question, answer, sort_order) VALUES (?, ?, ?)'
  ).run(question, answer ?? null, sort_order ?? 0)

  return NextResponse.json({ id: result.lastInsertRowid }, { status: 201 })
}
