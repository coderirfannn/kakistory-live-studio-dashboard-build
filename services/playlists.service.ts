import type { Playlist } from '@/types/studio'
import { apiFetch } from './api-client'

export type PlaylistDraft = Omit<Playlist, 'id' | 'updatedAt'>

export interface PlaylistService {
  list(): Promise<Playlist[]>
  create(draft: PlaylistDraft): Promise<Playlist>
  update(id: string, patch: Partial<PlaylistDraft>): Promise<Playlist>
  remove(id: string): Promise<void>
}

export const PlaylistService: PlaylistService = {
  list: () => apiFetch<Playlist[]>('/playlists'),
  create: (draft) => apiFetch<Playlist>('/playlists', { method: 'POST', body: JSON.stringify(draft) }),
  update: (id, patch) => apiFetch<Playlist>(`/playlists/${id}`, { method: 'PATCH', body: JSON.stringify(patch) }),
  remove: (id) => apiFetch<void>(`/playlists/${id}`, { method: 'DELETE' }),
}
