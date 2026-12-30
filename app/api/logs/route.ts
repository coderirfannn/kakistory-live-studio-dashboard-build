import { NextResponse } from 'next/server'
import { appendLogs, clearLogs } from '@/lib/studio-repo'
import type { LogEntry } from '@/types/studio'

export async function POST(request: Request) {
  try {
    const entries = (await request.json()) as Omit<LogEntry, 'id'>[]
    const inserted = await appendLogs(entries)
    return NextResponse.json(inserted, { status: 201 })
  } catch (error) {
    console.error('POST /api/logs failed:', error)
    return NextResponse.json({ error: 'Failed to append logs' }, { status: 500 })
  }
}

export async function DELETE() {
  try {
    await clearLogs()
    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('DELETE /api/logs failed:', error)
    return NextResponse.json({ error: 'Failed to clear logs' }, { status: 500 })
  }
}
