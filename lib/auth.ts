import crypto from 'node:crypto'
import { cookies } from 'next/headers'
import { query } from '@/lib/db'
import { ensureDatabaseInitialized } from '@/lib/schema'

const SESSION_COOKIE = 'kakistory_session'
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7 // 7 days

export interface AuthUser {
  id: string
  email: string
  name: string
  role: string
}

interface SessionPayload extends AuthUser {
  exp: number
}

function getAuthSecret(): string {
  return process.env.AUTH_SECRET || 'kakistory-dev-fallback-secret-change-in-prod'
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex')
  const derived = crypto.scryptSync(password, salt, 64).toString('hex')
  return `${salt}:${derived}`
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, keyHex] = storedHash.split(':')
  if (!salt || !keyHex) return false
  const derived = crypto.scryptSync(password, salt, 64)
  const expected = Buffer.from(keyHex, 'hex')
  if (derived.length !== expected.length) return false
  return crypto.timingSafeEqual(derived, expected)
}

function signToken(payload: SessionPayload): string {
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url')
  const sig = crypto.createHmac('sha256', getAuthSecret()).update(body).digest('base64url')
  return `${body}.${sig}`
}

function verifyToken(token: string): SessionPayload | null {
  const [body, sig] = token.split('.')
  if (!body || !sig) return null
  const expected = crypto.createHmac('sha256', getAuthSecret()).update(body).digest('base64url')
  const sigBuf = Buffer.from(sig)
  const expBuf = Buffer.from(expected)
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null
  }
  try {
    const parsed = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as SessionPayload
    if (!parsed.exp || Date.now() > parsed.exp) return null
    return parsed
  } catch {
    return null
  }
}

export async function authenticateUser(email: string, password: string): Promise<AuthUser | null> {
  await ensureDatabaseInitialized()
  const rows = await query<{
    id: string
    email: string
    name: string
    role: string
    password_hash: string
  }>('SELECT id, email, name, role, password_hash FROM studio_users WHERE LOWER(email) = LOWER($1) LIMIT 1', [
    email.trim(),
  ])
  const user = rows[0]
  if (!user) return null
  if (!verifyPassword(password, user.password_hash)) return null
  return { id: user.id, email: user.email, name: user.name, role: user.role }
}

export async function setSessionCookie(user: AuthUser): Promise<void> {
  const token = signToken({
    ...user,
    exp: Date.now() + SESSION_TTL_SECONDS * 1000,
  })
  const store = await cookies()
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_TTL_SECONDS,
  })
}

export async function clearSessionCookie(): Promise<void> {
  const store = await cookies()
  store.delete(SESSION_COOKIE)
}

export async function getSessionUser(): Promise<AuthUser | null> {
  const store = await cookies()
  const token = store.get(SESSION_COOKIE)?.value
  if (!token) return null
  const payload = verifyToken(token)
  if (!payload) return null
  return { id: payload.id, email: payload.email, name: payload.name, role: payload.role }
}
