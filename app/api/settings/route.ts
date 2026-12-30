import { NextResponse } from 'next/server'
import { getSettingsAndChannel, updateSettings } from '@/lib/studio-repo'
import type { StudioSettings } from '@/types/studio'

export async function GET() {
  try {
    const { settings } = await getSettingsAndChannel()
    return NextResponse.json(settings)
  } catch (error) {
    console.error('GET /api/settings failed:', error)
    return NextResponse.json({ error: 'Failed to fetch settings' }, { status: 500 })
  }
}

export async function PATCH(request: Request) {
  try {
    const patch = (await request.json()) as Partial<StudioSettings>
    const updated = await updateSettings(patch)
    return NextResponse.json(updated)
  } catch (error) {
    console.error('PATCH /api/settings failed:', error)
    return NextResponse.json({ error: 'Failed to update settings' }, { status: 500 })
  }
}
