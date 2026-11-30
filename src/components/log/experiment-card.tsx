'use client';

import Link from 'next/link';
import { useState } from 'react';
import { toast } from 'sonner';
import type { ContentPiece, Experiment, ExperimentStatus, Pillar } from '@/types';
import { repos } from '@/lib/data';
import { EXPERIMENT_STATUSES, experimentDay, formatRupees } from '@/lib/experiments';
import { formatDate } from '@/lib/utils/format';
import { Card, Label, Select, Textarea } from '@/components/ui/primitives';
import { ExperimentTag } from '@/components/common/experiment-tag';

/** The scoreboard: real numbers only, always in JetBrains Mono. */
export function Scoreboard({ exp }: { exp: Experiment }) {
  const day = experimentDay(exp);
  const { spent, earned, count, countLabel } = exp.scoreboard;
  const cells: [string, string][] = [
    ['Day', exp.clockDays ? `${Math.min(day, exp.clockDays)} / ${exp.clockDays}` : String(day)],
    ['Spent', formatRupees(spent)],
    ['Earned', formatRupees(earned)],
  ];
  if (count !== undefined) cells.push([countLabel ?? 'Count', count.toLocaleString('en-IN')]);
  return (
    <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-md border bg-border">
      {cells.map(([k, v]) => (
        <div key={k} className="bg-card px-3 py-2">
          <dt className="truncate text-[11px] text-muted-foreground">{k}</dt>
          <dd className="font-mono text-sm font-medium tabular-nums">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

export function ExperimentCard({ exp, pillar, pieces }: { exp: Experiment; pillar?: Pillar; pieces: ContentPiece[] }) {
  const [status, setStatus] = useState<ExperimentStatus>(exp.status);
  const ending = status === 'shipped' || status === 'failed' || status === 'killed';

  const changeStatus = async (next: ExperimentStatus) => {
    setStatus(next);
    try {
      await repos.experiments.setStatus(exp.id, next);
      toast.success(`Status: ${next.toUpperCase()}`);
    } catch (err) {
      setStatus(exp.status);
      toast.error(err instanceof Error ? err.message : 'Could not change the status.');
    }
  };

  return (
    <Card className="flex flex-col gap-3 p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <ExperimentTag experiment={{ number: exp.number, status }} pillar={pillar} />
        <span className="font-mono text-[11px] text-muted-foreground">
          {formatDate(exp.startedAt, 'short')}
          {exp.endedAt && ` → ${formatDate(exp.endedAt, 'short')}`}
        </span>
      </div>
      <div>
        <h2 className="text-base font-semibold leading-snug">{exp.title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{exp.bet}</p>
      </div>
      <Scoreboard exp={exp} />
      {(ending || exp.lesson) && (
        <div className="space-y-1">
          <Label htmlFor={`lesson-${exp.id}`}>What it taught me (one honest line)</Label>
          <Textarea
            id={`lesson-${exp.id}`}
            className="min-h-14 font-serif text-base italic"
            defaultValue={exp.lesson ?? ''}
            placeholder="turns out I was wrong about…"
            onBlur={(e) => e.target.value !== (exp.lesson ?? '') && repos.experiments.update(exp.id, { lesson: e.target.value })}
          />
        </div>
      )}
      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t pt-3">
        <p className="text-xs text-muted-foreground">
          {pieces.length === 0 ? (
            'No content yet'
          ) : (
            <>
              {pieces.length} piece{pieces.length === 1 ? '' : 's'}:{' '}
              {pieces.slice(0, 2).map((p, i) => (
                <span key={p.id}>
                  {i > 0 && ', '}
                  <Link href={`/content/${p.id}`} className="hover:underline">{p.title}</Link>
                </span>
              ))}
              {pieces.length > 2 && ` +${pieces.length - 2}`}
            </>
          )}
        </p>
        <Select aria-label={`Status of ${exp.title}`} className="h-8 w-32 font-mono text-xs" value={status} onChange={(e) => changeStatus(e.target.value as ExperimentStatus)}>
          {EXPERIMENT_STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
        </Select>
      </div>
    </Card>
  );
}
