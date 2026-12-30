import { DEMO_SCHEDULES } from '@/lib/mock-data'
import type { Schedule, ScheduleStatus } from '@/types/studio'
import { apiFetch, IS_DEMO_MODE, mockDelay } from './api-client'

export type ScheduleDraft = Omit<Schedule, 'id' | 'status'>

export interface ScheduleService {
  list(): Promise<Schedule[]>
  create(draft: ScheduleDraft): Promise<Schedule>
  update(id: string, patch: Partial<ScheduleDraft>): Promise<Schedule>
  setStatus(id: string, status: ScheduleStatus): Promise<Schedule>
  remove(id: string): Promise<void>
}

/**
 * Overlap detection currently runs in the client (see findScheduleConflict).
 * The persisted backend must repeat the same check inside a transaction before
 * inserting a schedule — this mock only echoes the validated draft.
 */
function createMockScheduleService(): ScheduleService {
  let store: Schedule[] = DEMO_SCHEDULES.map((schedule) => ({ ...schedule }))

  return {
    async list() {
      await mockDelay(160)
      return store.map((schedule) => ({ ...schedule }))
    },
    async create(draft) {
      await mockDelay(240)
      const schedule: Schedule = {
        id: `s-${Date.now().toString(36)}`,
        ...draft,
        status: 'scheduled',
      }
      store = [...store, schedule]
      return { ...schedule }
    },
    async update(id, patch) {
      await mockDelay(180)
      const existing = store.find((schedule) => schedule.id === id)
      if (!existing) throw new Error(`Schedule ${id} not found`)
      const next = { ...existing, ...patch }
      store = store.map((schedule) => (schedule.id === id ? next : schedule))
      return { ...next }
    },
    async setStatus(id, status) {
      await mockDelay(140)
      const existing = store.find((schedule) => schedule.id === id)
      if (!existing) throw new Error(`Schedule ${id} not found`)
      const next = { ...existing, status }
      store = store.map((schedule) => (schedule.id === id ? next : schedule))
      return { ...next }
    },
    async remove(id) {
      await mockDelay(160)
      store = store.filter((schedule) => schedule.id !== id)
    },
  }
}

function createHttpScheduleService(): ScheduleService {
  return {
    list: () => apiFetch<Schedule[]>('/schedules'),
    create: (draft) => apiFetch<Schedule>('/schedules', { method: 'POST', body: JSON.stringify(draft) }),
    update: (id, patch) => apiFetch<Schedule>(`/schedules/${id}`, { method: 'PATCH', body: JSON.stringify(patch) }),
    setStatus: (id, status) =>
      apiFetch<Schedule>(`/schedules/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
    remove: (id) => apiFetch<void>(`/schedules/${id}`, { method: 'DELETE' }),
  }
}

export const ScheduleService: ScheduleService = IS_DEMO_MODE
  ? createMockScheduleService()
  : createHttpScheduleService()
