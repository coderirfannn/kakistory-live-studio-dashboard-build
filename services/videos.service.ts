import { DEMO_VIDEOS } from '@/lib/mock-data'
import type { UploadVideoInput, Video, VideoStatusCode } from '@/types/studio'
import { apiFetch, IS_DEMO_MODE, mockDelay } from './api-client'

export interface VideoService {
  list(): Promise<Video[]>
  create(input: UploadVideoInput): Promise<Video>
  update(id: string, patch: Partial<Omit<Video, 'id'>>): Promise<Video>
  setStatus(id: string, status: VideoStatusCode): Promise<Video>
  remove(id: string): Promise<void>
}

/** Demo implementation: operates on an in-memory copy of the sample library. */
function createMockVideoService(): VideoService {
  let store: Video[] = DEMO_VIDEOS.map((video) => ({ ...video }))

  return {
    async list() {
      await mockDelay(160)
      return store.map((video) => ({ ...video }))
    },
    async create(input) {
      await mockDelay(320)
      const video: Video = {
        id: `v-${Date.now().toString(36)}`,
        ...input,
        uploadedAt: new Date().toISOString(),
        status: 'processing',
        views: 0,
      }
      store = [video, ...store]
      return { ...video }
    },
    async update(id, patch) {
      await mockDelay(160)
      const existing = store.find((video) => video.id === id)
      if (!existing) throw new Error(`Video ${id} not found`)
      const next = { ...existing, ...patch }
      store = store.map((video) => (video.id === id ? next : video))
      return { ...next }
    },
    async setStatus(id, status) {
      await mockDelay(120)
      const existing = store.find((video) => video.id === id)
      if (!existing) throw new Error(`Video ${id} not found`)
      const next = { ...existing, status }
      store = store.map((video) => (video.id === id ? next : video))
      return { ...next }
    },
    async remove(id) {
      await mockDelay(160)
      store = store.filter((video) => video.id !== id)
    },
  }
}

function createHttpVideoService(): VideoService {
  return {
    list: () => apiFetch<Video[]>('/videos'),
    create: (input) => apiFetch<Video>('/videos', { method: 'POST', body: JSON.stringify(input) }),
    update: (id, patch) => apiFetch<Video>(`/videos/${id}`, { method: 'PATCH', body: JSON.stringify(patch) }),
    setStatus: (id, status) => apiFetch<Video>(`/videos/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
    remove: (id) => apiFetch<void>(`/videos/${id}`, { method: 'DELETE' }),
  }
}

export const VideoService: VideoService = IS_DEMO_MODE ? createMockVideoService() : createHttpVideoService()
