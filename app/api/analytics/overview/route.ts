import { NextResponse } from 'next/server'
import { listSessions } from '@/lib/studio-repo'

export async function GET() {
  try {
    const sessions = await listSessions()
    const totalDurationSeconds = sessions.reduce((sum, s) => sum + s.durationSeconds, 0)
    const peakConcurrent = sessions.length > 0 ? Math.max(...sessions.map((s) => s.peakViewers)) : 0
    const active = sessions.find((s) => s.status === 'live')

    return NextResponse.json({
      currentViewers: active?.views ?? 0,
      currentViewersDelta: 0,
      peakConcurrent,
      peakConcurrentDelta: 0,
      totalDurationSeconds,
      totalDurationDelta: 0,
      totalSessions: sessions.length,
      totalSessionsDelta: 0,
    })
  } catch (error) {
    console.error('GET /api/analytics/overview failed:', error)
    return NextResponse.json({ error: 'Failed to load overview metrics' }, { status: 500 })
  }
}
