'use client';

import type { DateRange, RangePreset } from '@/types';
import { useQueryParams } from '@/hooks/use-query-params';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/primitives';

const PRESETS: RangePreset[] = ['7d', '28d', '90d', 'custom'];

export function useRangeParam(): DateRange {
  const { get } = useQueryParams();
  const p = get('range');
  const preset: RangePreset = PRESETS.includes(p as RangePreset) ? (p as RangePreset) : '28d';
  return { preset, from: get('from'), to: get('to') };
}

export function RangeControls() {
  const { set } = useQueryParams();
  const range = useRangeParam();
  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="flex rounded-md border p-0.5" role="group" aria-label="Date range">
        {PRESETS.map((p) => (
          <Button key={p} size="sm" variant={range.preset === p ? 'secondary' : 'ghost'} aria-pressed={range.preset === p} onClick={() => set({ range: p === '28d' ? undefined : p })} className="capitalize">
            {p}
          </Button>
        ))}
      </div>
      {range.preset === 'custom' && (
        <>
          <Input type="date" aria-label="From" className="w-40" value={range.from ?? ''} onChange={(e) => set({ from: e.target.value })} />
          <Input type="date" aria-label="To" className="w-40" value={range.to ?? ''} onChange={(e) => set({ to: e.target.value })} />
        </>
      )}
    </div>
  );
}
