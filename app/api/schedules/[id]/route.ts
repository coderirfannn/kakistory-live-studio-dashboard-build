import { NextResponse } from 'next/server'
import { deleteSchedule, updateSchedule } from '@/lib/studio-repo'
import type { ScheduleDraft } from '@/services/schedule.service'

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const patch = (await request.json()) as Partial<ScheduleDraft>
    const updated = await updateSchedule(id, patch)
    if (!updated) return NextResponse.json({ error: 'Schedule not found' }, { status: 404 })
    return NextResponse.json(updated)
  } catch (error) {
    console.error('PATCH /api/schedules/[id] failed:', error)
    return NextResponse.json({ error: 'Failed to update schedule' }, { status: 500 })
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    await deleteSchedule(id)
    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('DELETE /api/schedules/[id] failed:', error)
    return NextResponse.json({ error: 'Failed to delete schedule' }, { status: 500 })
  }
}
