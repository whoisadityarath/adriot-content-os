import { TrendingDown, TrendingUp } from 'lucide-react';
import type { ReactNode } from 'react';
import { Card } from '@/components/ui/primitives';
import { cn } from '@/lib/utils/cn';
import { Sparkline } from './lazy';

export function KpiCard({ label, value, delta, deltaLabel, spark, footer }: { label: string; value: string; delta?: number; deltaLabel?: string; spark?: number[]; footer?: ReactNode }) {
  return (
    <Card className="p-4">
      <p className="text-xs text-muted-foreground">{label}</p>
      <div className="mt-1 flex items-baseline gap-2">
        <p className="font-mono text-2xl font-medium tabular-nums">{value}</p>
        {delta !== undefined && (
          <span className={cn('inline-flex items-center gap-0.5 text-xs', delta >= 0 ? 'text-success' : 'text-danger')}>
            {delta >= 0 ? <TrendingUp className="size-3" aria-hidden /> : <TrendingDown className="size-3" aria-hidden />}
            {deltaLabel}
          </span>
        )}
      </div>
      {spark && spark.length > 1 && <div className="mt-2"><Sparkline data={spark} /></div>}
      {footer && <div className="mt-2 text-xs text-muted-foreground">{footer}</div>}
    </Card>
  );
}
