import { NextResponse } from 'next/server'
import { appendLogs, startLiveSession, updateRuntime } from '@/lib/studio-repo'
import type { LogEntry, StreamConfig } from '@/types/studio'

function clock(): string {
  return new Date().toTimeString().slice(0, 8)
}

export async function POST(request: Request) {
  try {
    const config = (await request.json()) as StreamConfig
    await updateRuntime({ status: 'live', config, elapsedSeconds: 0, playbackSeconds: 0 })
    const session = await startLiveSession(config)
    const logEntries: Omit<LogEntry, 'id'>[] = [
      { time: clock(), level: 'info', message: `Session ${session.id} started.` },
      { time: clock(), level: 'info', message: `Playlist ${config.playlistId || 'none'} queued at ${config.quality}.` },
      { time: clock(), level: 'success', message: 'Broadcast is live and persisted to Supabase.' },
    ]
    await appendLogs(logEntries)
    return NextResponse.json({ logs: logEntries, session })
  } catch (error) {
    console.error('POST /api/streaming/start failed:', error)
    return NextResponse.json({ error: 'Failed to start broadcast' }, { status: 500 })
  }
}
