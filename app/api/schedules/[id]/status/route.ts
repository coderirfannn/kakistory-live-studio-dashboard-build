import { NextResponse } from 'next/server'
import { updateSchedule } from '@/lib/studio-repo'
import type { ScheduleStatus } from '@/types/studio'

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const { status } = (await request.json()) as { status: ScheduleStatus }
    const updated = await updateSchedule(id, { status })
    if (!updated) return NextResponse.json({ error: 'Schedule not found' }, { status: 404 })
    return NextResponse.json(updated)
  } catch (error) {
    console.error('PATCH /api/schedules/[id]/status failed:', error)
    return NextResponse.json({ error: 'Failed to update schedule status' }, { status: 500 })
  }
}
