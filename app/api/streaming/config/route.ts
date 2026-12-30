import { NextResponse } from 'next/server'
import { getRuntime, updateRuntime } from '@/lib/studio-repo'
import type { StreamConfig } from '@/types/studio'

export async function PATCH(request: Request) {
  try {
    const patch = (await request.json()) as Partial<StreamConfig>
    const current = await getRuntime()
    const updated = await updateRuntime({ config: { ...current.config, ...patch } })
    return NextResponse.json(updated)
  } catch (error) {
    console.error('PATCH /api/streaming/config failed:', error)
    return NextResponse.json({ error: 'Failed to update stream config' }, { status: 500 })
  }
}
