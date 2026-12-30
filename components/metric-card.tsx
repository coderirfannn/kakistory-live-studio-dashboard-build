import { ArrowDownRight, ArrowUpRight, type LucideIcon } from 'lucide-react'

import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'

interface MetricCardProps {
  label: string
  value: string
  icon: LucideIcon
  hint?: string
  delta?: {
    value: number
    suffix?: string
    caption?: string
  }
  className?: string
}

export function MetricCard({ label, value, icon: Icon, hint, delta, className }: MetricCardProps) {
  const isUp = (delta?.value ?? 0) >= 0
  const DeltaIcon = isUp ? ArrowUpRight : ArrowDownRight

  return (
    <Card className={cn('flex flex-col gap-3 p-5', className)}>
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">{label}</p>
        <span className="grid size-7 place-items-center rounded-md border border-border bg-secondary/60 text-muted-foreground">
          <Icon className="size-3.5" aria-hidden="true" />
        </span>
      </div>
      <p className="tabular text-[1.75rem] leading-none font-semibold tracking-tight text-foreground">{value}</p>
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
        {delta ? (
          <span
            className={cn(
              'inline-flex items-center gap-0.5 font-medium',
              isUp ? 'text-success' : 'text-primary',
            )}
          >
            <DeltaIcon className="size-3.5" aria-hidden="true" />
            {isUp ? '+' : ''}
            {delta.value}
            {delta.suffix ?? '%'}
          </span>
        ) : null}
        {delta?.caption ? <span>{delta.caption}</span> : null}
        {hint ? <span>{hint}</span> : null}
      </div>
    </Card>
  )
}
