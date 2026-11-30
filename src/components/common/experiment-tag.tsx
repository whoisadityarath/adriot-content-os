import type { Experiment, Pillar } from '@/types';
import { expCode } from '@/lib/experiments';
import { cn } from '@/lib/utils/cn';

/**
 * The experiment tag (Brand Guidelines §4): a small rounded box in JetBrains Mono,
 * with the status word in Signal Orange. EXP 027 · GROUND · RUNNING
 */
export function ExperimentTag({
  experiment,
  pillar,
  className,
}: {
  experiment?: Pick<Experiment, 'number' | 'status'>;
  pillar?: Pick<Pillar, 'name'>;
  className?: string;
}) {
  if (!experiment) return null;
  // Light theme: Ink fill, because small orange text on Bone is too low-contrast.
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-sm border border-foreground bg-foreground px-1.5 py-0.5 font-mono text-[11px] font-medium uppercase tracking-wide text-background dark:border-border dark:bg-muted dark:text-foreground', className)}
    >
      <span>{expCode(experiment.number)}</span>
      {pillar && (
        <>
          <span className="opacity-60" aria-hidden>·</span>
          <span>{pillar.name}</span>
        </>
      )}
      <span className="opacity-60" aria-hidden>·</span>
      <span className="text-accent">{experiment.status}</span>
    </span>
  );
}
