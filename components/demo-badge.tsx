import { Info } from 'lucide-react'

import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'

interface DemoBadgeProps {
  label?: string
  hint?: string
  className?: string
}

export function DemoBadge({
  label = 'Demo data',
  hint = 'Sample values bundled with the UI. Nothing here is read from YouTube or the streaming worker yet — replace the service module with a live backend to show real numbers.',
  className,
}: DemoBadgeProps) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <span
            className={cn(
              'inline-flex h-5 items-center gap-1 rounded-md border border-dashed border-warning/40 bg-warning/10 px-1.5 text-[11px] font-medium tracking-wide text-warning uppercase',
              className,
            )}
          >
            {label}
            <Info className="size-3" aria-hidden="true" />
          </span>
        }
      />
      <TooltipContent>{hint}</TooltipContent>
    </Tooltip>
  )
}
