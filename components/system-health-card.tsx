import type { LucideIcon } from 'lucide-react'

import { StatusBadge } from '@/components/status-badge'
import { Card } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import type { Tone } from '@/lib/stream-meta'
import type { ServiceState } from '@/types/studio'

export const SERVICE_STATE_META: Record<ServiceState, { label: string; tone: Tone }> = {
  operational: { label: 'Operational', tone: 'success' },
  degraded: { label: 'Degraded', tone: 'warning' },
  down: { label: 'Down', tone: 'danger' },
}

interface SystemHealthCardProps {
  label: string
  value: string
  icon: LucideIcon
  hint?: string
  progress?: number
  state?: ServiceState
}

export function SystemHealthCard({ label, value, icon: Icon, hint, progress, state }: SystemHealthCardProps) {
  return (
    <Card className="flex flex-col gap-3 p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">{label}</p>
        <span className="grid size-7 place-items-center rounded-md border border-border bg-secondary/60 text-muted-foreground">
          <Icon className="size-3.5" aria-hidden="true" />
        </span>
      </div>
      {state ? (
        <StatusBadge tone={SERVICE_STATE_META[state].tone} dot pulse={state !== 'down'} className="w-fit">
          {SERVICE_STATE_META[state].label}
        </StatusBadge>
      ) : (
        <p className="tabular text-2xl leading-none font-semibold tracking-tight text-foreground">{value}</p>
      )}
      {progress !== undefined ? <Progress value={progress} aria-label={`${label} utilisation`} /> : null}
      {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
    </Card>
  )
}
