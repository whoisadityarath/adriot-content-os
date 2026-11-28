'use client';

import { ShieldAlert } from 'lucide-react';
import { useAgentRuns, useAgents } from '@/hooks/use-data';
import { Card, PageHeader } from '@/components/ui/primitives';
import { DataState, GridSkeleton } from '@/components/common/states';
import { AgentCard } from './agent-card';

export function GlobalRules() {
  return (
    <Card className="mb-4 flex items-start gap-2 border-accent/40 bg-accent/5 p-3 text-sm">
      <ShieldAlert className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden />
      <p><span className="font-medium">Global rule:</span> agents never publish or schedule. Anything going public passes through Approval, and only Aditya schedules.</p>
    </Card>
  );
}

export function AgentConsole() {
  const agents = useAgents();
  const runs = useAgentRuns();
  return (
    <div>
      <PageHeader title="Agents" description="The AI team. Agent outputs are simulated in this phase." />
      <GlobalRules />
      <DataState query={agents} skeleton={<GridSkeleton count={8} className="xl:grid-cols-4" />}>
        {(list) => (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {list.map((a) => <AgentCard key={a.id} agent={a} runs={(runs.data ?? []).filter((r) => r.agentId === a.id)} />)}
          </div>
        )}
      </DataState>
    </div>
  );
}
