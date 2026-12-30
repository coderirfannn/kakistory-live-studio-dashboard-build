import { DEMO_HEALTH } from '@/lib/mock-data'
import type { WorkerHealth } from '@/types/studio'
import { apiFetch, IS_DEMO_MODE, mockDelay } from './api-client'

export interface SystemHealthService {
  getHealth(): Promise<WorkerHealth>
}

/** Demo telemetry — values are static samples, not live server metrics. */
function createMockSystemHealthService(): SystemHealthService {
  return {
    async getHealth() {
      await mockDelay(380)
      return {
        ...DEMO_HEALTH,
        heartbeatSecondsAgo: 2,
        cpuPercent: 44,
        ramPercent: 62,
        networkInMbps: Number((DEMO_HEALTH.networkInMbps + Math.random() * 0.8).toFixed(1)),
        lastHealthCheckAt: new Date().toISOString(),
      }
    },
  }
}

function createHttpSystemHealthService(): SystemHealthService {
  return {
    getHealth: () => apiFetch<WorkerHealth>('/system/health'),
  }
}

export const SystemHealthService: SystemHealthService = IS_DEMO_MODE
  ? createMockSystemHealthService()
  : createHttpSystemHealthService()
