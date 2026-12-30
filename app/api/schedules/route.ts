import { NextResponse } from 'next/server'
import { findScheduleConflict } from '@/lib/schedule-utils'
import { createSchedule, listSchedules } from '@/lib/studio-repo'
import type { ScheduleDraft } from '@/services/schedule.service'

export async function GET() {
  try {
    const schedules = await listSchedules()
    return NextResponse.json(schedules)
  } catch (error) {
    console.error('GET /api/schedules failed:', error)
    return NextResponse.json({ error: 'Failed to list schedules' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const draft = (await request.json()) as ScheduleDraft
    const existing = await listSchedules()
    const conflict = findScheduleConflict(draft, existing)
    if (conflict) {
      return NextResponse.json(
        { error: `Conflicts with "${conflict.name}" (${conflict.date} ${conflict.startTime})` },
        { status: 409 },
      )
    }
    const created = await createSchedule(draft)
    return NextResponse.json(created, { status: 201 })
  } catch (error) {
    console.error('POST /api/schedules failed:', error)
    return NextResponse.json({ error: 'Failed to create schedule' }, { status: 500 })
  }
}
