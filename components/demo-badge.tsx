import { CheckCircle2 } from 'lucide-react'

import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'

interface DemoBadgeProps {
  label?: string
  hint?: string
  className?: string
}

export function DemoBadge({
  label = 'Supabase Live',
  hint = 'Connected to live Next.js API backend & Supabase Postgres database.',
  className,
}: DemoBadgeProps) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <span
            className={cn(
              'inline-flex h-5 items-center gap-1 rounded-md border border-emerald-500/40 bg-emerald-500/10 px-1.5 text-[11px] font-medium tracking-wide text-emerald-500 uppercase',
              className,
            )}
          >
            {label}
            <CheckCircle2 className="size-3" aria-hidden="true" />
          </span>
        }
      />
      <TooltipContent>{hint}</TooltipContent>
    </Tooltip>
  )
}
