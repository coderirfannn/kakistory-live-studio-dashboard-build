import { NextResponse } from 'next/server'
import type { ViewerRange } from '@/lib/studio-constants'
import { listSessions } from '@/lib/studio-repo'
import type { ViewerPoint } from '@/types/studio'

const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const raw = searchParams.get('range')
    const range: ViewerRange = raw === '24h' || raw === '7d' || raw === '30d' ? raw : '24h'
    const days = range === '24h' ? 1 : range === '7d' ? 7 : 30
    const cutoff = Date.now() - days * 24 * 3600 * 1000

    const sessions = await listSessions()
    const filtered = sessions
      .filter((s) => new Date(s.startedAt).getTime() >= cutoff)
      .reverse()

    const points: ViewerPoint[] = filtered.map((s) => {
      const d = new Date(s.startedAt)
      const label =
        range === '24h'
          ? `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
          : `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]}`
      return { label, viewers: s.peakViewers }
    })

    return NextResponse.json(points)
  } catch (error) {
    console.error('GET /api/analytics/viewers failed:', error)
    return NextResponse.json({ error: 'Failed to load viewer series' }, { status: 500 })
  }
}
