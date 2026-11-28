'use client';

import Link from 'next/link';
import { ArrowLeft, Loader2, Play } from 'lucide-react';
import { useState } from 'react';
import type { AgentId } from '@/types';
import { useAgent, useAgentRuns, useContentList, useIdeas } from '@/hooks/use-data';
import { agentDef } from '@/lib/agents/registry';
import { formatDate, formatRelative } from '@/lib/utils/format';
import { cn } from '@/lib/utils/cn';
import { Button } from '@/components/ui/button';
import { Badge, Card, CardContent, CardHeader, CardTitle, tableClass } from '@/components/ui/primitives';
import { DataState, EmptyState, GridSkeleton } from '@/components/common/states';
import { AgentStatusBadge, stats, useRunNow } from './agent-card';
import { AgentConfigForm } from './agent-config-form';
import { GlobalRules } from './agent-console';
import { LogViewer } from './log-viewer';

function RunNowPanel({ agent }: { agent: NonNullable<ReturnType<typeof useAgent>['data']> }) {
  const { lines, running, run } = useRunNow(agent);
  return (
    <div>
      <Button onClick={run} disabled={running || !agent.enabled}>
        {running ? <Loader2 className="animate-spin" /> : <Play />} {running ? 'Running…' : 'Run now'}
      </Button>
      {lines.length > 0 && <LogViewer logs={lines} live={running} className="mt-3" />}
    </div>
  );
}

export function AgentDetail({ id }: { id: AgentId }) {
  const agent = useAgent(id);
  const runs = useAgentRuns(id);
  const ideas = useIdeas();
  const content = useContentList();
  const [runId, setRunId] = useState<string>();
  const def = agentDef(id);

  const touched = [...new Set((runs.data ?? []).flatMap((r) => r.touchedIds))].slice(0, 15).map((tid) => {
    const c = content.data?.find((x) => x.id === tid);
    if (c) return { id: tid, label: c.title, href: `/content/${c.id}`, kind: 'Content' };
    const i = ideas.data?.find((x) => x.id === tid);
    return i ? { id: tid, label: i.title, href: `/ideas?q=${encodeURIComponent(i.title)}&status=all`, kind: 'Idea' } : undefined;
  }).filter((x) => !!x);

  const selected = runs.data?.find((r) => r.id === runId) ?? runs.data?.[0];

  return (
    <div>
      <Link href="/agents" className="mb-3 inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-3" /> Agents
      </Link>
      <DataState query={agent} skeleton={<GridSkeleton count={4} className="lg:grid-cols-2" />}>
        {(a) =>
          !a ? (
            <EmptyState title="Agent not found" />
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h1 className="flex items-center gap-2 text-xl font-semibold">{a.name} <AgentStatusBadge status={a.status} /></h1>
                  <p className="mt-1 text-sm text-muted-foreground">{def.job}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Reads: {def.reads.join(', ')} · Writes: {def.writes.join(', ')} · Runs (7d): {stats(runs.data ?? []).count}
                  </p>
                </div>
                <RunNowPanel agent={a} />
              </div>
              <GlobalRules />
              <div className="grid gap-4 xl:grid-cols-2">
                <Card>
                  <CardHeader><CardTitle>Run history</CardTitle></CardHeader>
                  <CardContent className="max-h-96 overflow-y-auto p-0 pt-2">
                    <table className={tableClass.table}>
                      <thead>
                        <tr>{['Started', 'Status', 'Summary'].map((h) => <th key={h} className={tableClass.th}>{h}</th>)}</tr>
                      </thead>
                      <tbody>
                        {(runs.data ?? []).map((r) => (
                          <tr key={r.id} className={cn('cursor-pointer hover:bg-muted/40', selected?.id === r.id && 'bg-muted')} onClick={() => setRunId(r.id)}>
                            <td className={`${tableClass.td} whitespace-nowrap text-xs`}>
                              <button type="button" className="text-left" onClick={() => setRunId(r.id)}>{formatDate(r.startedAt, 'datetime')}</button>
                            </td>
                            <td className={tableClass.td}>
                              <Badge tone={r.status === 'success' ? 'success' : r.status === 'failed' ? 'danger' : 'accent'}>{r.status}</Badge>
                            </td>
                            <td className={`${tableClass.td} text-xs`}>{r.summary}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader><CardTitle>Logs {selected && <span className="font-normal text-muted-foreground">· {formatRelative(selected.startedAt)}</span>}</CardTitle></CardHeader>
                  <CardContent>{selected ? <LogViewer logs={selected.logs} /> : <p className="text-sm text-muted-foreground">No runs yet.</p>}</CardContent>
                </Card>
                <Card>
                  <CardHeader><CardTitle>Configuration</CardTitle></CardHeader>
                  <CardContent><AgentConfigForm key={`${a.id}-${a.enabled}-${a.model}-${a.schedule}`} agent={a} /></CardContent>
                </Card>
                <Card>
                  <CardHeader><CardTitle>Items this agent touched</CardTitle></CardHeader>
                  <CardContent>
                    {touched.length === 0 ? (
                      <p className="text-sm text-muted-foreground">Nothing yet.</p>
                    ) : (
                      <ul className="space-y-1.5 text-sm">
                        {touched.map((t) => (
                          <li key={t.id} className="flex items-center gap-2">
                            <Badge>{t.kind}</Badge>
                            <Link href={t.href} className="hover:underline">{t.label}</Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          )
        }
      </DataState>
    </div>
  );
}
