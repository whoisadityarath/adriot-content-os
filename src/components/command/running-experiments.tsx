'use client';

import Link from 'next/link';
import { useExperiments, usePillars } from '@/hooks/use-data';
import { Card, CardContent, CardHeader, CardTitle, Skeleton } from '@/components/ui/primitives';
import { ExperimentTag } from '@/components/common/experiment-tag';
import { Scoreboard } from '@/components/log/experiment-card';

/** Running experiments with their scoreboards. */
export function RunningExperiments() {
  const experiments = useExperiments();
  const pillars = usePillars();
  const running = (experiments.data ?? []).filter((e) => e.status === 'running');

  return (
    <Card>
      <CardHeader>
        <CardTitle>Running experiments</CardTitle>
        <Link href="/log" className="text-xs text-muted-foreground hover:text-foreground hover:underline">The Log →</Link>
      </CardHeader>
      <CardContent>
        {!experiments.data ? (
          <div className="grid gap-3 md:grid-cols-2"><Skeleton className="h-28" /><Skeleton className="h-28" /></div>
        ) : running.length === 0 ? (
          <p className="text-sm text-muted-foreground">Nothing running. Start the next experiment in the Log.</p>
        ) : (
          <ul className="grid gap-3 md:grid-cols-2">
            {running.map((e) => (
              <li key={e.id} className="space-y-2 rounded-md border p-3">
                <ExperimentTag experiment={e} pillar={pillars.data?.find((p) => p.id === e.pillarId)} />
                <p className="text-sm font-medium">{e.title}</p>
                <Scoreboard exp={e} />
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
