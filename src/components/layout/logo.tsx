import type { ReactNode } from 'react';
import { cn } from '@/lib/utils/cn';

/**
 * Adriot has no logo, icon or mark (Brand Guidelines §4). The name is written in
 * Space Grotesk Bold, with the signature orange underline under it.
 */
export function Logo({ compact = false, className }: { compact?: boolean; className?: string }) {
  return (
    <span className={cn('relative inline-block select-none font-sans font-bold tracking-tight text-foreground', compact ? 'text-xs' : 'text-lg', className)}>
      Adriot
      <svg className="absolute -bottom-1 left-0 h-1.5 w-full text-accent" viewBox="0 0 100 6" preserveAspectRatio="none" aria-hidden>
        <path d="M2 4.2 C 25 1.8, 60 1.4, 98 3.4" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      </svg>
    </span>
  );
}

/** The orange underline under one key word. Use once per screen at most. */
export function Underline({ children }: { children: ReactNode }) {
  return (
    <span className="relative inline-block">
      {children}
      <svg className="absolute -bottom-1 left-0 h-2 w-full text-accent" viewBox="0 0 100 8" preserveAspectRatio="none" aria-hidden>
        <path d="M2 5.5 C 25 2.5, 60 2, 98 4.5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      </svg>
    </span>
  );
}
