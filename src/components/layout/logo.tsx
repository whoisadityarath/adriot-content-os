import { cn } from '@/lib/utils/cn';

/** Placeholder wordmark. Replace this single component when the final logo is ready. */
export function Logo({ compact = false, className }: { compact?: boolean; className?: string }) {
  return (
    <span className={cn('select-none font-bold tracking-[0.2em] text-foreground', className)} aria-label="ADRIOT">
      {compact ? 'A' : 'ADRIOT'}
    </span>
  );
}
