import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'

export function isAdminRequest(req: NextRequest): boolean {
  const session = req.cookies.get('admin_session')?.value
  return session === process.env.ADMIN_PASSWORD
}

export function isAdmin(): boolean {
  const cookieStore = cookies()
  const session = cookieStore.get('admin_session')?.value
  return session === process.env.ADMIN_PASSWORD
}

export function unauthorizedResponse() {
  return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
}
