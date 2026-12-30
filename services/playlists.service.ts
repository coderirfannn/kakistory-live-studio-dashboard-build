import { DEMO_PLAYLISTS } from '@/lib/mock-data'
import type { Playlist } from '@/types/studio'
import { apiFetch, IS_DEMO_MODE, mockDelay } from './api-client'

export type PlaylistDraft = Omit<Playlist, 'id' | 'updatedAt'>

export interface PlaylistService {
  list(): Promise<Playlist[]>
  create(draft: PlaylistDraft): Promise<Playlist>
  update(id: string, patch: Partial<PlaylistDraft>): Promise<Playlist>
  remove(id: string): Promise<void>
}

function createMockPlaylistService(): PlaylistService {
  let store: Playlist[] = DEMO_PLAYLISTS.map((playlist) => ({ ...playlist, videoIds: [...playlist.videoIds] }))

  return {
    async list() {
      await mockDelay(160)
      return store.map((playlist) => ({ ...playlist, videoIds: [...playlist.videoIds] }))
    },
    async create(draft) {
      await mockDelay(240)
      const playlist: Playlist = {
        id: `p-${Date.now().toString(36)}`,
        ...draft,
        updatedAt: new Date().toISOString(),
      }
      store = [playlist, ...store]
      return { ...playlist, videoIds: [...playlist.videoIds] }
    },
    async update(id, patch) {
      await mockDelay(180)
      const existing = store.find((playlist) => playlist.id === id)
      if (!existing) throw new Error(`Playlist ${id} not found`)
      const next: Playlist = { ...existing, ...patch, updatedAt: new Date().toISOString() }
      store = store.map((playlist) => (playlist.id === id ? next : playlist))
      return { ...next, videoIds: [...next.videoIds] }
    },
    async remove(id) {
      await mockDelay(160)
      store = store.filter((playlist) => playlist.id !== id)
    },
  }
}

function createHttpPlaylistService(): PlaylistService {
  return {
    list: () => apiFetch<Playlist[]>('/playlists'),
    create: (draft) => apiFetch<Playlist>('/playlists', { method: 'POST', body: JSON.stringify(draft) }),
    update: (id, patch) => apiFetch<Playlist>(`/playlists/${id}`, { method: 'PATCH', body: JSON.stringify(patch) }),
    remove: (id) => apiFetch<void>(`/playlists/${id}`, { method: 'DELETE' }),
  }
}

export const PlaylistService: PlaylistService = IS_DEMO_MODE
  ? createMockPlaylistService()
  : createHttpPlaylistService()
