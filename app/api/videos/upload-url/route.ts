import { NextResponse } from 'next/server'

const SUPABASE_URL = (process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://atcnfvrnfweybhodqvxt.supabase.co').replace(/\/$/, '')
const BUCKET = 'videos'

export async function POST(request: Request) {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!serviceKey) {
    return NextResponse.json(
      { error: 'SUPABASE_SERVICE_ROLE_KEY is not configured in environment variables.' },
      { status: 400 },
    )
  }

  try {
    const { filename } = (await request.json()) as { filename?: string }
    const safeName = (filename || 'video.mp4').replace(/[^a-zA-Z0-9._-]/g, '_')
    const objectPath = `${Date.now().toString(36)}-${safeName}`

    const authHeaders = {
      Authorization: `Bearer ${serviceKey}`,
      apikey: serviceKey,
      'Content-Type': 'application/json',
    }

    // Ensure public bucket exists (ignore 409 Already Exists)
    await fetch(`${SUPABASE_URL}/storage/v1/bucket`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({ id: BUCKET, name: BUCKET, public: true }),
    }).catch(() => undefined)

    // Create signed upload URL
    const signRes = await fetch(`${SUPABASE_URL}/storage/v1/object/upload/sign/${BUCKET}/${objectPath}`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({}),
    })

    const signData = (await signRes.json()) as { url?: string; error?: string; message?: string }
    if (!signRes.ok || !signData.url) {
      return NextResponse.json(
        { error: signData.message || signData.error || 'Failed to create signed upload URL' },
        { status: 500 },
      )
    }

    const signedUrl = signData.url.startsWith('http') ? signData.url : `${SUPABASE_URL}/storage/v1${signData.url}`
    const publicUrl = `${SUPABASE_URL}/storage/v1/object/public/${BUCKET}/${objectPath}`

    return NextResponse.json({ signedUrl, publicUrl, path: objectPath })
  } catch (error) {
    console.error('POST /api/videos/upload-url failed:', error)
    return NextResponse.json({ error: 'Failed to prepare upload' }, { status: 500 })
  }
}
