import { NextResponse } from 'next/server'
import { authenticateUser, setSessionCookie } from '@/lib/auth'

export async function POST(request: Request) {
  try {
    const { email, password } = (await request.json()) as { email?: string; password?: string }
    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required' }, { status: 400 })
    }
    const user = await authenticateUser(email, password)
    if (!user) {
      return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 })
    }
    await setSessionCookie(user)
    return NextResponse.json({ user })
  } catch (error) {
    console.error('POST /api/auth/login failed:', error)
    return NextResponse.json({ error: 'Login failed' }, { status: 500 })
  }
}
