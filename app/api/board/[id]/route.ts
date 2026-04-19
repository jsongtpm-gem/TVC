import { NextRequest, NextResponse } from 'next/server'
import { getDb } from '@/db'
import { isAdminRequest, unauthorizedResponse } from '@/lib/auth'

interface Props { params: { id: string } }

export async function PUT(req: NextRequest, { params }: Props) {
  if (!isAdminRequest(req)) return unauthorizedResponse()
  const { name, role, bio, sort_order } = await req.json()

  getDb().prepare('UPDATE board_members SET name=?, role=?, bio=?, sort_order=? WHERE id=?')
    .run(name, role ?? null, bio ?? null, sort_order ?? 0, params.id)
  // photo is updated separately via POST /api/board/[id]/photo

  return NextResponse.json({ ok: true })
}

export async function DELETE(req: NextRequest, { params }: Props) {
  if (!isAdminRequest(req)) return unauthorizedResponse()
  getDb().prepare('DELETE FROM board_members WHERE id = ?').run(params.id)
  return NextResponse.json({ ok: true })
}
