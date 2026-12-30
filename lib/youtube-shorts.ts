import { getValidYouTubeAccessToken } from '@/lib/youtube-live'

export async function uploadShortToYouTube(params: {
  clipUrl: string
  title: string
  description: string
  scheduledAt?: string | null
}): Promise<{ youtubeVideoId: string; status: 'scheduled' | 'published' }> {
  const token = await getValidYouTubeAccessToken()
  if (!token) {
    throw new Error('YouTube channel is not connected via OAuth.')
  }

  // Download rendered clip from Supabase Storage
  const clipRes = await fetch(params.clipUrl)
  if (!clipRes.ok) {
    throw new Error(`Could not fetch clip from storage (${clipRes.status})`)
  }
  const clipBuffer = await clipRes.arrayBuffer()

  const scheduleMs = params.scheduledAt ? new Date(params.scheduledAt).getTime() : 0
  const isScheduled = scheduleMs > Date.now() + 120_000

  const metadata = {
    snippet: {
      title: params.title.slice(0, 100),
      description: params.description.slice(0, 5000),
      categoryId: '24',
    },
    status: isScheduled
      ? {
          privacyStatus: 'private',
          publishAt: new Date(scheduleMs).toISOString(),
          selfDeclaredMadeForKids: false,
        }
      : {
          privacyStatus: 'public',
          selfDeclaredMadeForKids: false,
        },
  }

  // Start resumable upload session
  const initRes = await fetch(
    'https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json; charset=UTF-8',
        'X-Upload-Content-Length': String(clipBuffer.byteLength),
        'X-Upload-Content-Type': 'video/mp4',
      },
      body: JSON.stringify(metadata),
    },
  )

  if (!initRes.ok) {
    const err = (await initRes.json().catch(() => ({}))) as { error?: { message?: string } }
    throw new Error(err.error?.message || `YouTube upload init failed (${initRes.status})`)
  }

  const uploadUrl = initRes.headers.get('location')
  if (!uploadUrl) {
    throw new Error('YouTube did not return an upload session URL.')
  }

  const putRes = await fetch(uploadUrl, {
    method: 'PUT',
    headers: {
      'Content-Type': 'video/mp4',
      'Content-Length': String(clipBuffer.byteLength),
    },
    body: clipBuffer,
  })

  const putData = (await putRes.json().catch(() => ({}))) as { id?: string; error?: { message?: string } }
  if (!putRes.ok || !putData.id) {
    throw new Error(putData.error?.message || `YouTube video upload failed (${putRes.status})`)
  }

  return {
    youtubeVideoId: putData.id,
    status: isScheduled ? 'scheduled' : 'published',
  }
}
