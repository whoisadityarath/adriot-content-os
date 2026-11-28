'use client';

import Link from 'next/link';
import { Loader2, Play } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import type { Agent, AgentRun, AgentStatus, LogLine } from '@/types';
import { repos } from '@/lib/data';
import { formatPercent, formatRelative } from '@/lib/utils/format';
import { Button } from '@/components/ui/button';
import { Badge, Card } from '@/components/ui/primitives';
import { LogViewer } from './log-viewer';

const STATUS_TONE: Record<AgentStatus, 'success' | 'accent' | 'danger' | 'neutral'> = {
  idle: 'neutral',
  running: 'accent',
  failed: 'danger',
  paused: 'neutral',
};

export function AgentStatusBadge({ status }: { status: AgentStatus }) {
  return <Badge tone={STATUS_TONE[status]} className="capitalize">{status === 'running' && <span className="size-1.5 animate-pulse rounded-full bg-accent" />}{status}</Badge>;
}

export function stats(runs: AgentRun[]) {
  const week = runs.filter((r) => Date.now() - new Date(r.startedAt).getTime() < 7 * 86_400_000);
  const done = week.filter((r) => r.status !== 'running');
  return { count: week.length, success: done.length ? (done.filter((r) => r.status === 'success').length / done.length) * 100 : undefined };
}

/** Runs an agent and streams its log lines into local state. */
export function useRunNow(agent: Agent) {
  const [lines, setLines] = useState<LogLine[]>([]);
  const [running, setRunning] = useState(false);
  const run = async () => {
    setLines([]);
    setRunning(true);
    try {
      const result = await repos.agents.runNow(agent.id, (l) => setLines((prev) => [...prev, l]));
      toast.success(result.summary);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Run failed');
    } finally {
      setRunning(false);
    }
  };
  return { lines, running, run };
}

export function AgentCard({ agent, runs }: { agent: Agent; runs: AgentRun[] }) {
  const { lines, running, run } = useRunNow(agent);
  const s = stats(runs);
  return (
    <Card className="flex flex-col p-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <Link href={`/agents/${agent.id}`} className="font-semibold hover:underline">{agent.name}</Link>
          <p className="mt-0.5 text-xs text-muted-foreground">{agent.role}</p>
        </div>
        <AgentStatusBadge status={running ? 'running' : agent.status} />
      </div>
      <dl className="mt-3 grid grid-cols-2 gap-2 text-xs">
        <div><dt className="text-muted-foreground">Last run</dt><dd>{formatRelative(agent.lastRunAt)}</dd></div>
        <div><dt className="text-muted-foreground">Next run</dt><dd>{agent.nextRunAt ? formatRelative(agent.nextRunAt) : agent.schedule}</dd></div>
        <div><dt className="text-muted-foreground">Runs (7d)</dt><dd>{s.count}</dd></div>
        <div><dt className="text-muted-foreground">Success rate</dt><dd>{formatPercent(s.success, 0)}</dd></div>
      </dl>
      {lines.length > 0 && <LogViewer logs={lines} live={running} className="mt-3" />}
      <div className="mt-auto flex gap-2 pt-3">
        <Button size="sm" onClick={run} disabled={running || !agent.enabled}>
          {running ? <Loader2 className="animate-spin" /> : <Play />} {running ? 'Running…' : 'Run now'}
        </Button>
        <Button size="sm" variant="ghost" asChild><Link href={`/agents/${agent.id}`}>Details</Link></Button>
      </div>
    </Card>
  );
}
