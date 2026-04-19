import { NextRequest, NextResponse } from 'next/server'
import { isAdminRequest, unauthorizedResponse } from '@/lib/auth'
import { writeFile } from 'fs/promises'
import path from 'path'
import { getDb } from '@/db'

interface Props { params: { id: string } }

export async function POST(req: NextRequest, { params }: Props) {
  if (!isAdminRequest(req)) return unauthorizedResponse()

  const formData = await req.formData()
  const file = formData.get('photo') as File | null
  if (!file) return NextResponse.json({ error: 'No file provided' }, { status: 400 })

  const allowedTypes = ['image/png', 'image/jpeg', 'image/webp']
  if (!allowedTypes.includes(file.type)) {
    return NextResponse.json({ error: 'File must be PNG, JPG, or WebP' }, { status: 400 })
  }

  const ext = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg'
  const filename = `${params.id}.${ext}`
  const destPath = path.join(process.cwd(), 'public', 'uploads', 'board', filename)

  await writeFile(destPath, Buffer.from(await file.arrayBuffer()))

  const photoUrl = `/uploads/board/${filename}`
  getDb().prepare('UPDATE board_members SET photo = ? WHERE id = ?').run(photoUrl, params.id)

  return NextResponse.json({ ok: true, photo: photoUrl })
}
