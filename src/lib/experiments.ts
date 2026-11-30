import type { Experiment, ExperimentStatus, Pillar } from '@/types';

export const EXPERIMENT_STATUSES: { id: ExperimentStatus; label: string }[] = [
  { id: 'running', label: 'RUNNING' },
  { id: 'shipped', label: 'SHIPPED' },
  { id: 'failed', label: 'FAILED' },
  { id: 'paused', label: 'PAUSED' },
  { id: 'killed', label: 'KILLED' },
];

/** EXP 027 */
export function expCode(n: number): string {
  return `EXP ${String(n).padStart(3, '0')}`;
}

/** EXP 027 · GROUND · RUNNING */
export function experimentTag(exp: Pick<Experiment, 'number' | 'status'>, pillar?: Pick<Pillar, 'name'>): string {
  return [expCode(exp.number), pillar?.name, exp.status.toUpperCase()].filter(Boolean).join(' · ');
}

/** Day count since the experiment started (day 1 = start day). Stops at the end date. */
export function experimentDay(exp: Pick<Experiment, 'startedAt' | 'endedAt'>, now = Date.now()): number {
  const end = exp.endedAt ? new Date(exp.endedAt).getTime() : now;
  return Math.max(1, Math.floor((end - new Date(exp.startedAt).getTime()) / 86_400_000) + 1);
}

/** Rupees in the Indian format: ₹1,10,000. Real numbers are never rounded. */
export function formatRupees(n: number): string {
  return `₹${new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(n)}`;
}
