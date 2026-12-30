import { NextResponse } from 'next/server'
import { getBootstrapSnapshot } from '@/lib/studio-repo'

export async function GET() {
  try {
    const snapshot = await getBootstrapSnapshot()
    return NextResponse.json(snapshot)
  } catch (error) {
    console.error('GET /api/studio/bootstrap failed:', error)
    return NextResponse.json({ error: 'Failed to load studio state' }, { status: 500 })
  }
}
