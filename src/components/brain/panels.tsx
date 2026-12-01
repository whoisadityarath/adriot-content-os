'use client';

import Link from 'next/link';
import type { Agent, AgentId } from '@/types';
import { BRAIN_EDGES, BRAIN_NODES, nodeById, type BrainMessage, type NodeId } from '@/lib/brain/graph';
import type { IdentityPart } from '@/lib/brain/identity';
import { agentDef } from '@/lib/agents/registry';
import { cn, tokenColor } from '@/lib/utils/cn';

export const PANEL = 'rounded-lg border bg-card';
const HEAD = 'flex items-center justify-between border-b px-3 py-2 font-mono text-[11px] uppercase tracking-wide text-muted-foreground';

const SHORT: Record<NodeId, string> = {
  core: 'BB', you: 'YOU', trend_scout: 'TS', strategist: 'ST', script_writer: 'SW', editor: 'ED',
  repurposer: 'RP', brand_qa: 'QA', analytics: 'AN', portfolio_curator: 'PC',
};

function Bar({ pct, hot = false }: { pct: number; hot?: boolean }) {
  return (
    <div className="h-1 w-full overflow-hidden rounded-full bg-muted" role="presentation">
      <div className={cn('h-full rounded-full transition-[width] duration-700', hot ? 'bg-accent' : 'bg-foreground/70')} style={{ width: `${pct}%` }} />
    </div>
  );
}

export interface AgentActivity {
  task: string;
  pct: number;
}

/** Every agent, what it is doing right now, and how far along it is. */
export function AgentList({ agents, activity, selected, onSelect }: { agents: Agent[]; activity: Partial<Record<AgentId, AgentActivity>>; selected?: NodeId; onSelect: (id: NodeId) => void }) {
  return (
    <section className={PANEL} aria-label="Agents">
      <div className={HEAD}>
        <span>Agents</span>
        <span>{agents.filter((a) => a.status === 'running').length} / {agents.length} running</span>
      </div>
      <ul className="divide-y">
        {agents.map((a) => {
          const act = activity[a.id];
          return (
            <li key={a.id}>
              <button type="button" onClick={() => onSelect(a.id)} aria-pressed={selected === a.id} className={cn('w-full px-3 py-2 text-left hover:bg-muted', selected === a.id && 'bg-muted')}>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-medium uppercase">{a.name}</span>
                  <span className={cn('font-mono text-[10px] uppercase', a.status === 'running' ? 'text-accent' : a.status === 'failed' ? 'text-danger' : 'text-muted-foreground')}>{a.status}</span>
                </div>
                <p className="mt-0.5 truncate text-xs text-muted-foreground">{a.status === 'running' ? act?.task ?? 'Starting…' : a.status === 'paused' ? 'Paused' : 'Waiting for work'}</p>
                {a.status === 'running' && <div className="mt-1.5"><Bar pct={act?.pct ?? 5} hot /></div>}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** How complete each part of the brand identity is. */
export function IdentityMeters({ parts, score }: { parts: IdentityPart[]; score: number }) {
  return (
    <section className={PANEL} aria-label="Brand identity">
      <div className={HEAD}>
        <span>Brand identity</span>
        <span className="text-foreground">{score}%</span>
      </div>
      <ul className="space-y-2.5 p-3">
        {parts.map((p) => (
          <li key={p.id}>
            <div className="mb-1 flex items-baseline justify-between gap-2 text-xs">
              <span>{p.label}</span>
              <span className="font-mono text-muted-foreground">{p.pct}%</span>
            </div>
            <Bar pct={p.pct} />
            {p.missing && <p className="mt-0.5 text-[11px] text-muted-foreground">Needs: {p.missing}</p>}
          </li>
        ))}
      </ul>
      <div className="border-t px-3 py-2 text-xs">
        <Link href="/brand" className="underline decoration-accent decoration-2 underline-offset-4 hover:text-accent">Open the Brand Brain</Link>
      </div>
    </section>
  );
}

/** Details for the node picked on the map. */
export function NodeDetail({ id, agent }: { id: NodeId; agent?: Agent }) {
  const outs = BRAIN_EDGES.filter((e) => e.from === id);
  const ins = BRAIN_EDGES.filter((e) => e.to === id);
  const def = id !== 'core' && id !== 'you' ? agentDef(id) : undefined;
  const list = (edges: typeof outs, dir: 'to' | 'from') => (
    <ul className="space-y-0.5">
      {edges.map((e) => (
        <li key={`${e.from}-${e.to}`} className="text-xs">
          <span className="font-mono text-muted-foreground">{dir === 'to' ? '→' : '←'} {nodeById(dir === 'to' ? e.to : e.from).label}</span> · {e.label}
        </li>
      ))}
    </ul>
  );
  return (
    <section className={PANEL} aria-label="Selected">
      <div className={HEAD}>
        <span>{nodeById(id).label}</span>
        {def && <Link href={`/agents/${id}`} className="normal-case text-foreground hover:underline">Open agent</Link>}
      </div>
      <div className="space-y-3 p-3 text-xs">
        {def && <p>{def.job}</p>}
        {id === 'core' && <p>The single source of truth. Every agent reads it before working; some agents propose updates from what they learn.</p>}
        {id === 'you' && <p>You approve every draft and edit the Brand Brain. Nothing goes out without you.</p>}
        {agent && <p className="font-mono text-muted-foreground">{agent.model} · {agent.schedule}</p>}
        {outs.length > 0 && <div><p className="mb-1 text-muted-foreground">Sends</p>{list(outs, 'to')}</div>}
        {ins.length > 0 && <div><p className="mb-1 text-muted-foreground">Receives</p>{list(ins, 'from')}</div>}
      </div>
    </section>
  );
}

/** Live hand-offs between agents. */
export function ActivityStream({ messages }: { messages: BrainMessage[] }) {
  return (
    <section className={PANEL} aria-label="Agent activity">
      <div className={HEAD}>
        <span>Activity</span>
        <span>{messages.length} events</span>
      </div>
      <ol className="h-56 overflow-y-auto px-3 py-2 font-mono text-[11px]" aria-live="off">
        {messages.map((m) => (
          <li key={m.id} className="flex gap-2 py-0.5">
            <span className="shrink-0 text-muted-foreground">{new Date(m.at).toLocaleTimeString('en-IN', { hour12: false })}</span>
            <span className="shrink-0">{SHORT[m.from]}→{SHORT[m.to]}</span>
            <span className="truncate text-muted-foreground">{m.text}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

const MATRIX_IDS = BRAIN_NODES.map((n) => n.id);

/** Who talks to whom: row sends, column receives. */
export function CommsMatrix({ messages }: { messages: BrainMessage[] }) {
  const count = (f: NodeId, t: NodeId) => messages.filter((m) => m.from === f && m.to === t).length;
  const max = Math.max(1, ...MATRIX_IDS.flatMap((f) => MATRIX_IDS.map((t) => count(f, t))));
  return (
    <section className={PANEL} aria-label="Agent communication">
      <div className={HEAD}>
        <span>Comms matrix</span>
        <span>row sends → column</span>
      </div>
      <div className="overflow-x-auto p-3">
        <table className="font-mono text-[10px]">
          <thead>
            <tr>
              <th />
              {MATRIX_IDS.map((id) => <th key={id} scope="col" className="px-0.5 pb-1 font-medium text-muted-foreground" title={nodeById(id).label}>{SHORT[id]}</th>)}
            </tr>
          </thead>
          <tbody>
            {MATRIX_IDS.map((f) => (
              <tr key={f}>
                <th scope="row" className="pr-1.5 text-right font-medium text-muted-foreground" title={nodeById(f).label}>{SHORT[f]}</th>
                {MATRIX_IDS.map((t) => {
                  const n = count(f, t);
                  return (
                    <td key={t} className="p-0.5">
                      <span
                        className="block size-5 rounded-sm border"
                        style={{ backgroundColor: n ? tokenColor('foreground', 0.15 + 0.7 * (n / max)) : undefined }}
                        title={`${nodeById(f).label} → ${nodeById(t).label}: ${n}`}
                      />
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export const isAgentId = (id: NodeId): id is AgentId => id !== 'core' && id !== 'you';
