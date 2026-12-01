'use client';

import { Maximize2, Minimize2, Pause, Play } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { AgentId } from '@/types';
import { useActiveWorkspace, useAgents, useBrand } from '@/hooks/use-data';
import { AGENT_TASKS, nextMessage, type BrainMessage, type NodeId } from '@/lib/brain/graph';
import { identityProgress, identityScore } from '@/lib/brain/identity';
import { cn } from '@/lib/utils/cn';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/primitives';
import { BrainCanvas, type NodeStatus } from './brain-canvas';
import { ActivityStream, AgentList, CommsMatrix, IdentityMeters, isAgentId, NodeDetail, PANEL, type AgentActivity } from './panels';

const TICK_MS = 900;
/** An agent counts as working for this long after it sends something. */
const ACTIVE_MS = 4000;

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);
  return reduced;
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <p className="truncate font-mono text-[10px] uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="truncate font-mono text-sm font-medium">{value}</p>
    </div>
  );
}

/** Live map of the agents building the brand: who works, who hands off to whom, and how far the identity is. */
export function BrainView() {
  const agents = useAgents();
  const brand = useBrand();
  const workspace = useActiveWorkspace().data;
  const reduced = usePrefersReducedMotion();
  const [running, setRunning] = useState(true);
  const [expanded, setExpanded] = useState(false);
  const [selected, setSelected] = useState<NodeId>('core');
  const [messages, setMessages] = useState<BrainMessage[]>([]);
  const [activity, setActivity] = useState<Partial<Record<AgentId, AgentActivity & { step: number }>>>({});
  const [now, setNow] = useState(() => Date.now());
  const seq = useRef(0);

  const parts = useMemo(() => (brand.data ? identityProgress(brand.data) : []), [brand.data]);
  const score = identityScore(parts);
  const pillars = brand.data?.identity.pillars ?? [];

  // Agents that just sent something show as working; paused and failed keep their state.
  const status = useMemo(() => {
    const out: Partial<Record<NodeId, NodeStatus>> = {};
    for (const a of agents.data ?? []) {
      const recent = messages.some((m) => m.from === a.id && now - m.at < ACTIVE_MS);
      out[a.id] = a.status === 'paused' || a.status === 'failed' ? a.status : recent || a.status === 'running' ? 'running' : 'idle';
    }
    return out;
  }, [agents.data, messages, now]);

  // The simulation loop: one hand-off per tick.
  const statusRef = useRef(status);
  const pillarsRef = useRef(pillars);
  useEffect(() => {
    statusRef.current = status;
    pillarsRef.current = pillars;
  });
  useEffect(() => {
    if (!running || !agents.data) return;
    const timer = setInterval(() => {
      const m = nextMessage(++seq.current, statusRef.current, pillarsRef.current);
      setNow(m.at);
      setMessages((list) => [m, ...list].slice(0, 60));
      if (isAgentId(m.from)) {
        const from = m.from;
        setActivity((act) => {
          const cur = act[from] ?? { step: 0, pct: 5, task: AGENT_TASKS[from][0] };
          let pct = cur.pct + 18 + Math.round(Math.random() * 20);
          let step = cur.step;
          if (pct >= 100) {
            step = (step + 1) % AGENT_TASKS[from].length;
            pct = 8;
          }
          return { ...act, [from]: { step, pct, task: AGENT_TASKS[from][step] } };
        });
      }
    }, TICK_MS);
    return () => clearInterval(timer);
  }, [running, agents.data]);

  // Esc leaves the expanded view.
  useEffect(() => {
    if (!expanded) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setExpanded(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [expanded]);

  const activeCount = Object.values(status).filter((s) => s === 'running').length;
  const perMin = messages.filter((m) => now - m.at < 60_000).length;
  const selAgent = isAgentId(selected) ? agents.data?.find((a) => a.id === selected) : undefined;

  if (!agents.data || !brand.data) return <Skeleton className="h-[640px]" />;

  return (
    <div className={cn(expanded && 'fixed inset-0 z-50 overflow-y-auto bg-background p-4')}>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Brain</h1>
          <p className="mt-1 text-sm text-muted-foreground">Every agent working at once, handing work to each other and building {workspace?.name ?? 'the brand'}’s identity.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => setRunning((r) => !r)} aria-pressed={!running}>
            {running ? <><Pause /> Pause</> : <><Play /> Resume</>}
          </Button>
          <Button variant="outline" size="sm" onClick={() => setExpanded((x) => !x)}>
            {expanded ? <><Minimize2 /> Close full screen</> : <><Maximize2 /> Full screen</>}
          </Button>
        </div>
      </div>

      <div className={cn(PANEL, 'mb-3 grid grid-cols-2 gap-3 px-3 py-2 sm:grid-cols-3 lg:grid-cols-6')}>
        <Stat label="Workspace" value={workspace?.name ?? '…'} />
        <Stat label="Agents working" value={`${activeCount} / ${agents.data.length}`} />
        <Stat label="Hand-offs / min" value={String(perMin)} />
        <Stat label="Brand identity" value={`${score}%`} />
        <Stat label="Brand Brain" value={brand.data.version} />
        <div className="flex items-center justify-end">
          <span className="rounded-sm border px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wide text-muted-foreground" title="Agents are not connected to real AI yet. This shows how they will work together.">
            Simulated
          </span>
        </div>
      </div>

      <div className="grid gap-3 xl:grid-cols-[260px_minmax(0,1fr)_280px]">
        <div className="order-2 xl:order-1">
          <AgentList agents={agents.data.map((a) => ({ ...a, status: status[a.id] ?? a.status }))} activity={activity} selected={selected} onSelect={setSelected} />
        </div>
        <div className={cn(PANEL, 'order-1 h-[440px] overflow-hidden sm:h-[560px] xl:order-2', expanded && 'xl:h-[calc(100dvh-220px)]')}>
          <BrainCanvas messages={messages} status={status} score={score} selected={selected} onSelect={setSelected} animate={running && !reduced} />
        </div>
        <div className="order-3 space-y-3">
          <NodeDetail id={selected} agent={selAgent} />
          <IdentityMeters parts={parts} score={score} />
        </div>
      </div>

      <div className="mt-3 grid gap-3 lg:grid-cols-[minmax(0,1fr)_auto]">
        <ActivityStream messages={messages} />
        <CommsMatrix messages={messages} />
      </div>
    </div>
  );
}
