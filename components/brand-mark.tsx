import { cn } from '@/lib/utils'

/** Text-based mark standing in for the final KakiStory logo asset. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'relative grid size-8 shrink-0 place-items-center rounded-lg bg-primary font-mono text-sm font-bold text-primary-foreground',
        className,
      )}
    >
      K
      <span className="absolute -top-0.5 -right-0.5 size-2 rounded-full border-2 border-sidebar bg-success" />
    </span>
  )
}
