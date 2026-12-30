import { NextResponse } from 'next/server'
import { appendLogs, updateRuntime } from '@/lib/studio-repo'
import type { LogEntry } from '@/types/studio'

function clock(): string {
  return new Date().toTimeString().slice(0, 8)
}

export async function POST() {
  try {
    await updateRuntime({ status: 'paused' })
    const logEntries: Omit<LogEntry, 'id'>[] = [
      { time: clock(), level: 'warn', message: 'Playback paused by operator.' },
    ]
    await appendLogs(logEntries)
    return NextResponse.json({ logs: logEntries })
  } catch (error) {
    console.error('POST /api/streaming/pause failed:', error)
    return NextResponse.json({ error: 'Failed to pause playback' }, { status: 500 })
  }
}
