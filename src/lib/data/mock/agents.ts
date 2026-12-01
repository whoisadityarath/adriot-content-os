import { nanoid } from 'nanoid';
import type { AgentId, AgentRun, Idea, LogLine, Pillar, Signal } from '@/types';
import type { AgentsRepo } from '../repository';
import { agentOwner, platformMeta } from '@/lib/constants';
import { agentName } from '@/lib/agents/registry';
import { LOG_SCRIPT } from '@/mocks/agents';
import { newTrendIdeas } from '@/mocks/ideas';
import { createRng } from '@/mocks/rng';
import { clone, delay, mutateDb, readDb, readDelay } from './store';

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
let logInterval = 550;

/** Tests set this to 0 so runs finish instantly. */
export function setRunLogInterval(ms: number) {
  logInterval = ms;
}

function genericTrendIdeas(pillars: Pillar[], signals: Signal[], nowIso: string, rng: ReturnType<typeof createRng>): Idea[] {
  const picks = pillars.length ? pillars.slice(0, 3) : [undefined];
  return picks.map((p) => {
    const trend = rng.int(60, 95);
    const brand = rng.int(50, 85);
    return {
      id: `idea_${nanoid(8)}`,
      title: p ? `${p.name}: a trending angle worth testing` : 'A trending angle worth testing',
      hook: 'Start with the result, then show how.',
      pillarId: p?.id ?? '',
      source: 'trend_scout' as const,
      platforms: ['instagram', 'youtube'],
      score: { total: Math.round(trend * 0.4 + brand * 0.35 + 50 * 0.25), trend, brand, history: 50 },
      effort: 'M' as const,
      status: 'new' as const,
      signalIds: signals.map((s) => s.id),
      createdAt: nowIso,
    };
  });
}

/** What each simulated run changes in the data. Returns a summary and touched ids. */
function applyRunEffects(agentId: AgentId): { summary: string; touched: string[] } {
  const rng = createRng(Date.now());
  const now = Date.now();
  return mutateDb((db) => {
    const actor = agentOwner(agentId);
    const nowIso = new Date(now).toISOString();
    if (agentId === 'trend_scout') {
      const platform = rng.pick(['x', 'instagram', 'youtube', 'linkedin'] as const);
      const signals = Array.from({ length: 2 }, () => ({
        id: `sig_${nanoid(6)}`,
        platform,
        sourceUrl: `https://example.com/${platform}/trend-${nanoid(4)}`,
        summary: db.workspace.kind === 'demo' ? 'New format gaining traction in the AI creative niche' : 'A format gaining traction in this niche',
        metric: { label: 'Views (48h)', value: rng.int(50_000, 600_000) },
        detectedAt: nowIso,
      }));
      // Demo workspace uses its scripted ideas; others get one idea per pillar (or a general one).
      const ideas =
        db.workspace.kind === 'demo'
          ? newTrendIdeas(rng, now, signals, 3).map((i) => ({ ...i, id: `idea_${nanoid(8)}` }))
          : genericTrendIdeas(db.brand.identity.pillars, signals, nowIso, rng);
      db.signals.unshift(...signals);
      db.ideas.unshift(...ideas);
      const label = platformMeta(platform).label;
      const summary = `Trend Scout added ${ideas.length} ideas from ${label}`;
      db.feed.unshift({ id: nanoid(), actor, text: summary, ideaId: ideas[0].id, createdAt: nowIso });
      return { summary, touched: ideas.map((i) => i.id) };
    }
    if (agentId === 'strategist') {
      const fresh = db.ideas.filter((i) => i.status === 'new');
      fresh.forEach((i) => {
        i.score.trend = Math.min(100, Math.max(0, i.score.trend + rng.int(-5, 5)));
        i.score.total = Math.round(i.score.trend * 0.4 + i.score.brand * 0.35 + i.score.history * 0.25);
      });
      const summary = `Strategist rescored ${fresh.length} ideas`;
      db.feed.unshift({ id: nanoid(), actor, text: summary, createdAt: nowIso });
      return { summary, touched: fresh.slice(0, 5).map((i) => i.id) };
    }
    if (agentId === 'analytics') {
      const insight = { id: nanoid(), platform: 'instagram' as const, text: 'Carousels saved 2× more than Reels this week.', evidence: 'Saves per post, last 7 days', createdAt: nowIso };
      db.insights.unshift(insight);
      const summary = 'Analytics synced metrics and wrote 1 insight';
      db.feed.unshift({ id: nanoid(), actor, text: summary, createdAt: nowIso });
      return { summary, touched: [] };
    }
    const summary = `${agentName(agentId)} finished a run`;
    db.feed.unshift({ id: nanoid(), actor, text: summary, createdAt: nowIso });
    return { summary, touched: [] };
  });
}

export const mockAgentsRepo: AgentsRepo = {
  async list() {
    const db = await readDelay();
    return clone(db.agents);
  },

  async get(id) {
    const db = await readDelay();
    const a = db.agents.find((x) => x.id === id);
    return a ? clone(a) : undefined;
  },

  async runs(agentId) {
    const db = await readDelay();
    return clone(agentId ? db.runs.filter((r) => r.agentId === agentId) : db.runs);
  },

  async update(id, patch) {
    await delay();
    return mutateDb((db) => {
      const a = db.agents.find((x) => x.id === id);
      if (!a) throw new Error('Agent not found');
      Object.assign(a, patch);
      if (patch.enabled === false) a.status = 'paused';
      if (patch.enabled === true && a.status === 'paused') a.status = 'idle';
      return clone(a);
    });
  },

  async runNow(id, onLog) {
    const agent = readDb().agents.find((a) => a.id === id);
    if (!agent) throw new Error('Agent not found');
    if (!agent.enabled) throw new Error(`${agent.name} is paused. Enable it first.`);
    const runId = `run_${nanoid(8)}`;
    const startedAt = new Date().toISOString();
    mutateDb((db) => {
      db.agents.find((a) => a.id === id)!.status = 'running';
      db.runs.unshift({ id: runId, agentId: id, startedAt, status: 'running', summary: 'In progress…', logs: [], touchedIds: [] });
    });
    const logs: LogLine[] = [];
    for (const msg of [`Run started`, ...LOG_SCRIPT[id]]) {
      await sleep(logInterval);
      const line: LogLine = { t: new Date().toISOString(), level: 'info', msg };
      logs.push(line);
      onLog?.(line);
    }
    await delay();
    const { summary, touched } = applyRunEffects(id);
    const done: LogLine = { t: new Date().toISOString(), level: 'info', msg: `Done. ${summary}.` };
    logs.push(done);
    onLog?.(done);
    return mutateDb((db) => {
      const a = db.agents.find((x) => x.id === id)!;
      a.status = 'idle';
      a.lastRunAt = done.t;
      const run = db.runs.find((r) => r.id === runId)!;
      const finished: AgentRun = { ...run, status: 'success', finishedAt: done.t, summary, logs, touchedIds: touched };
      Object.assign(run, finished);
      return clone(finished);
    });
  },
};
