import { NextResponse } from 'next/server'
import { getSessionUser, hashPassword, verifyPassword } from '@/lib/auth'
import { query } from '@/lib/db'

export async function POST(request: Request) {
  try {
    const user = await getSessionUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { currentPassword, newPassword } = (await request.json()) as {
      currentPassword?: string
      newPassword?: string
    }

    if (!currentPassword || !newPassword || newPassword.length < 8) {
      return NextResponse.json(
        { error: 'Current password and a new password (min 8 chars) are required' },
        { status: 400 },
      )
    }

    const rows = await query<{ password_hash: string }>(
      'SELECT password_hash FROM studio_users WHERE id = $1 LIMIT 1',
      [user.id],
    )
    const row = rows[0]
    if (!row || !verifyPassword(currentPassword, row.password_hash)) {
      return NextResponse.json({ error: 'Current password is incorrect' }, { status: 400 })
    }

    const nextHash = hashPassword(newPassword)
    await query('UPDATE studio_users SET password_hash = $1 WHERE id = $2', [nextHash, user.id])
    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('POST /api/auth/password failed:', error)
    return NextResponse.json({ error: 'Failed to update password' }, { status: 500 })
  }
}
