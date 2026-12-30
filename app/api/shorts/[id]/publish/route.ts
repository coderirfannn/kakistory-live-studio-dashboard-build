import { NextResponse } from 'next/server'
import { getShortClip, updateShortClip } from '@/lib/studio-repo'
import { uploadShortToYouTube } from '@/lib/youtube-shorts'

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const clip = await getShortClip(id)
    if (!clip) {
      return NextResponse.json({ error: 'Short clip not found' }, { status: 404 })
    }
    if (!clip.clipUrl) {
      return NextResponse.json({ error: 'Clip is not rendered yet. Wait for worker to finish.' }, { status: 400 })
    }

    const body = (await request.json().catch(() => ({}))) as { scheduledAt?: string | null }
    const targetSchedule = body.scheduledAt !== undefined ? body.scheduledAt : clip.scheduledAt

    const result = await uploadShortToYouTube({
      clipUrl: clip.clipUrl,
      title: clip.title,
      description: clip.description,
      scheduledAt: targetSchedule,
    })

    const updated = await updateShortClip(id, {
      status: result.status,
      youtubeVideoId: result.youtubeVideoId,
      scheduledAt: targetSchedule,
      errorMessage: undefined,
    })

    return NextResponse.json(updated)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'YouTube upload failed'
    console.error('POST /api/shorts/[id]/publish failed:', error)
    const { id } = await params
    await updateShortClip(id, { status: 'failed', errorMessage: message }).catch(() => undefined)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
