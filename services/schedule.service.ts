import type { Schedule, ScheduleStatus } from '@/types/studio'
import { apiFetch } from './api-client'

export type ScheduleDraft = Omit<Schedule, 'id' | 'status'>

export interface ScheduleService {
  list(): Promise<Schedule[]>
  create(draft: ScheduleDraft): Promise<Schedule>
  update(id: string, patch: Partial<ScheduleDraft>): Promise<Schedule>
  setStatus(id: string, status: ScheduleStatus): Promise<Schedule>
  remove(id: string): Promise<void>
}

export const ScheduleService: ScheduleService = {
  list: () => apiFetch<Schedule[]>('/schedules'),
  create: (draft) => apiFetch<Schedule>('/schedules', { method: 'POST', body: JSON.stringify(draft) }),
  update: (id, patch) => apiFetch<Schedule>(`/schedules/${id}`, { method: 'PATCH', body: JSON.stringify(patch) }),
  setStatus: (id, status) =>
    apiFetch<Schedule>(`/schedules/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  remove: (id) => apiFetch<void>(`/schedules/${id}`, { method: 'DELETE' }),
}
