import type { UploadVideoInput, Video, VideoStatusCode } from '@/types/studio'
import { apiFetch } from './api-client'

export interface VideoService {
  list(): Promise<Video[]>
  create(input: UploadVideoInput): Promise<Video>
  update(id: string, patch: Partial<Omit<Video, 'id'>>): Promise<Video>
  setStatus(id: string, status: VideoStatusCode): Promise<Video>
  remove(id: string): Promise<void>
}

export const VideoService: VideoService = {
  list: () => apiFetch<Video[]>('/videos'),
  create: (input) => apiFetch<Video>('/videos', { method: 'POST', body: JSON.stringify(input) }),
  update: (id, patch) => apiFetch<Video>(`/videos/${id}`, { method: 'PATCH', body: JSON.stringify(patch) }),
  setStatus: (id, status) =>
    apiFetch<Video>(`/videos/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  remove: (id) => apiFetch<void>(`/videos/${id}`, { method: 'DELETE' }),
}
