import { NextRequest, NextResponse } from 'next/server'
import { getDb } from '@/db'
import { isAdminRequest, unauthorizedResponse } from '@/lib/auth'

interface Props { params: { id: string } }

export async function PUT(req: NextRequest, { params }: Props) {
  if (!isAdminRequest(req)) return unauthorizedResponse()
  const { question, answer, sort_order } = await req.json()

  getDb().prepare('UPDATE faqs SET question=?, answer=?, sort_order=? WHERE id=?')
    .run(question, answer ?? null, sort_order ?? 0, params.id)

  return NextResponse.json({ ok: true })
}

export async function DELETE(req: NextRequest, { params }: Props) {
  if (!isAdminRequest(req)) return unauthorizedResponse()
  getDb().prepare('DELETE FROM faqs WHERE id = ?').run(params.id)
  return NextResponse.json({ ok: true })
}
