import type { WorkerHealth } from '@/types/studio'
import { apiFetch } from './api-client'

export interface SystemHealthService {
  getHealth(): Promise<WorkerHealth>
}

export const SystemHealthService: SystemHealthService = {
  getHealth: () => apiFetch<WorkerHealth>('/system/health'),
}
