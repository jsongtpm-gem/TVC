import { NextRequest, NextResponse } from 'next/server'
import { isAdminRequest, unauthorizedResponse } from '@/lib/auth'
import { writeFile } from 'fs/promises'
import path from 'path'

export async function POST(req: NextRequest) {
  if (!isAdminRequest(req)) return unauthorizedResponse()

  const formData = await req.formData()
  const file = formData.get('logo') as File | null

  if (!file) return NextResponse.json({ error: 'No file provided' }, { status: 400 })

  const allowedTypes = ['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml']
  if (!allowedTypes.includes(file.type)) {
    return NextResponse.json({ error: 'File must be PNG, JPG, WebP, or SVG' }, { status: 400 })
  }

  const maxSize = 2 * 1024 * 1024 // 2 MB
  if (file.size > maxSize) {
    return NextResponse.json({ error: 'File must be under 2 MB' }, { status: 400 })
  }

  // Always save as logo.png so the Logo component can reliably find it.
  // (JPEG binary stored with a .png extension is handled correctly by browsers.)
  const filename = file.type === 'image/svg+xml' ? 'logo.svg' : 'logo.png'
  const destPath = path.join(process.cwd(), 'public', filename)

  const buffer = Buffer.from(await file.arrayBuffer())
  await writeFile(destPath, buffer)

  return NextResponse.json({ ok: true, path: `/${filename}` })
}
