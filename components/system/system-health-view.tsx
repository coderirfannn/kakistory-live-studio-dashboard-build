'use client'

import {
  Activity,
  CircleAlert,
  Cpu,
  HardDrive,
  MemoryStick,
  Network,
  RefreshCw,
  Server,
  TriangleAlert,
} from 'lucide-react'

import { DemoBadge } from '@/components/demo-badge'
import { PageHeader } from '@/components/page-header'
import { StatusBadge } from '@/components/status-badge'
import { StreamLogPanel } from '@/components/stream-log-panel'
import { useStudioData } from '@/components/studio-provider'
import { SystemHealthCard, SERVICE_STATE_META } from '@/components/system-health-card'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatClock, formatDateTime } from '@/lib/format'
import type { ServiceState } from '@/types/studio'

interface ServiceRow {
  name: string
  detail: string
  state: ServiceState
  latencyMs?: number
}

export function SystemHealthView() {
  const { health, healthRefreshing, refreshHealth } = useStudioData()
  const ffmpeg = health.ffmpeg

  const rows: ServiceRow[] = [
    {
      name: 'FFmpeg process',
      detail: `PID ${ffmpeg.pid} · ${ffmpeg.fps} fps · ${ffmpeg.bitrateKbps.toLocaleString('en-IN')} kbps · up ${formatClock(ffmpeg.uptimeSeconds)}`,
      state: ffmpeg.state,
    },
    { name: 'Redis connection', detail: 'stream:jobs queue reachable', state: health.redis },
    { name: 'Supabase connection', detail: 'Postgres pool accepting queries', state: health.supabase },
    { name: 'YouTube API connection', detail: 'OAuth token valid (simulated)', state: health.youtubeApi },
    {
      name: 'Worker heartbeat',
      detail: `Last ping ${health.heartbeatSecondsAgo}s ago`,
      state: health.heartbeatSecondsAgo <= 10 ? 'operational' : health.heartbeatSecondsAgo <= 30 ? 'degraded' : 'down',
    },
    ...health.services,
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        title="System Health"
        description="Worker, encoder and integration status for the KakiStory streaming stack."
        actions={
          <>
            <DemoBadge
              label="Demo telemetry"
              hint="These figures are sample values. When the backend exposes /system/health the same cards will show real worker telemetry."
            />
            <Button
              variant="outline"
              className="h-9"
              onClick={() => void refreshHealth()}
              disabled={healthRefreshing}
            >
              <RefreshCw className={healthRefreshing ? 'animate-spin' : undefined} aria-hidden="true" />
              {healthRefreshing ? 'Checking…' : 'Run health check'}
            </Button>
          </>
        }
      />

      <section aria-label="System metrics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <SystemHealthCard label="Backend status" value="" icon={Server} state={health.backend} hint="studio-api · ap-south-1" />
        <SystemHealthCard
          label="Streaming worker"
          value=""
          icon={Activity}
          state={health.worker}
          hint={`Heartbeat ${health.heartbeatSecondsAgo}s ago`}
        />
        <SystemHealthCard
          label="Network throughput"
          value={`${health.networkOutMbps.toFixed(1)} Mbps out`}
          icon={Network}
          hint={`${health.networkInMbps.toFixed(1)} Mbps in · RTMP uplink`}
        />
        <SystemHealthCard
          label="CPU usage"
          value={`${health.cpuPercent}%`}
          icon={Cpu}
          progress={health.cpuPercent}
          hint="8 vCPU worker pool"
        />
        <SystemHealthCard
          label="RAM usage"
          value={`${health.ramPercent}%`}
          icon={MemoryStick}
          progress={health.ramPercent}
          hint="16 GB allocated"
        />
        <SystemHealthCard
          label="Disk usage"
          value={`${health.diskPercent}%`}
          icon={HardDrive}
          progress={health.diskPercent}
          hint="512 GB video volume"
        />
      </section>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Card>
          <CardHeader className="flex-row items-center justify-between gap-2">
            <CardTitle>Service checks</CardTitle>
            <span className="text-xs text-muted-foreground">
              Last successful check {formatDateTime(health.lastHealthCheckAt)}
            </span>
          </CardHeader>
          <CardContent className="pt-1">
            <ul className="divide-y divide-border">
              {rows.map((row) => (
                <li key={row.name} className="flex items-start justify-between gap-4 py-3 first:pt-0 last:pb-0">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-foreground">{row.name}</p>
                    <p className="mt-0.5 truncate text-xs text-muted-foreground">{row.detail}</p>
                  </div>
                  <StatusBadge tone={SERVICE_STATE_META[row.state].tone} dot>
                    {SERVICE_STATE_META[row.state].label}
                  </StatusBadge>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Alerts</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 pt-1">
            {health.alerts.length === 0 ? (
              <p className="text-sm text-muted-foreground">No active alerts.</p>
            ) : (
              health.alerts.map((alert) => {
                const isError = alert.severity === 'error'
                const Icon = isError ? CircleAlert : TriangleAlert
                return (
                  <div
                    key={alert.id}
                    className={`flex gap-3 rounded-lg border p-3 ${
                      isError ? 'border-primary/30 bg-primary/5' : 'border-warning/30 bg-warning/5'
                    }`}
                  >
                    <Icon
                      className={`mt-0.5 size-4 shrink-0 ${isError ? 'text-primary' : 'text-warning'}`}
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-baseline gap-2">
                        <p className="text-sm font-medium text-foreground">{alert.title}</p>
                        <span className="text-[11px] text-muted-foreground">{formatDateTime(alert.timestamp)}</span>
                      </div>
                      <p className="mt-0.5 text-xs text-pretty text-muted-foreground">{alert.detail}</p>
                    </div>
                  </div>
                )
              })
            )}
          </CardContent>
        </Card>
      </div>

      <StreamLogPanel logs={health.logs} title="system.log" />
    </div>
  )
}
