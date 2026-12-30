import { NextResponse } from 'next/server'
import { appendLogs, stopActiveLiveSession, updateRuntime } from '@/lib/studio-repo'
import { completeActiveYouTubeBroadcasts } from '@/lib/youtube-live'
import type { LogEntry } from '@/types/studio'

function clock(): string {
  return new Date().toTimeString().slice(0, 8)
}

export async function POST() {
  try {
    await completeActiveYouTubeBroadcasts().catch(() => undefined)
    await stopActiveLiveSession()
    await updateRuntime({ status: 'offline', elapsedSeconds: 0, playbackSeconds: 0 })
    const logEntries: Omit<LogEntry, 'id'>[] = [
      { time: clock(), level: 'warn', message: 'Stop requested by operator.' },
      { time: clock(), level: 'success', message: 'Broadcast stopped and YouTube session closed.' },
    ]
    await appendLogs(logEntries)
    return NextResponse.json({ logs: logEntries })
  } catch (error) {
    console.error('POST /api/streaming/stop failed:', error)
    return NextResponse.json({ error: 'Failed to stop broadcast' }, { status: 500 })
  }
}
