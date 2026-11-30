import type { Agent, AgentId, AgentRun, AgentStatus, LogLine } from '@/types';
import { AGENT_REGISTRY } from '@/lib/agents/registry';
import { DAY, iso, type Rng } from './rng';

const STATUS: Record<AgentId, AgentStatus> = {
  trend_scout: 'idle',
  strategist: 'idle',
  script_writer: 'running',
  editor: 'running',
  repurposer: 'idle',
  brand_qa: 'idle',
  analytics: 'failed',
  portfolio_curator: 'paused',
};

const SUMMARY: Record<AgentId, string[]> = {
  trend_scout: ['Added 6 ideas from X', 'Added 4 ideas from Instagram', 'Found 3 new signals on YouTube'],
  strategist: ['Rescored 38 ideas', 'Built weekly plan: 6 pieces', 'Promoted 2 ideas to pipeline'],
  script_writer: ['Wrote script v2 for 1 piece', 'Drafted 3 hook options', 'Wrote X thread copy'],
  editor: ['Rough cut ready', 'Generated 3 thumbnails', 'Burned in captions'],
  repurposer: ['Created 4 platform versions', 'Cut 9:16 and 1:1 versions'],
  brand_qa: ['QA report: 92/100', 'QA report: 78/100, 2 warnings', 'Flagged missing captions'],
  analytics: ['Pulled metrics for 4 platforms', 'Wrote 2 insights', 'Synced 31 posts'],
  portfolio_curator: ['Suggested 3 pieces for Featured', 'Updated results section'],
};

export const LOG_SCRIPT: Record<AgentId, string[]> = {
  trend_scout: ['Reading Brand Brain v1.0', 'Scanning X for build-in-public topics', 'Scanning Instagram Reels', 'Scoring 42 candidate signals', 'Writing new ideas to Idea Bank'],
  strategist: ['Loading ideas and last 28 days of analytics', 'Checking each idea has an experiment, stakes and a number', 'Ranking backlog', 'Drafting weekly plan'],
  script_writer: ['Loading brief and video format', 'Packaging first: title, thumbnail idea, 3 hooks', 'Writing the beat sheet', 'Building shot list'],
  editor: ['Loading footage', 'Assembling rough cut', 'Cutting in Fast, Ground and Still modes', 'Burning in captions (Space Grotesk, one orange word)', 'Exporting thumbnails'],
  repurposer: ['Loading master piece', 'Applying platform jobs: YouTube journey, IG moment, LinkedIn lesson, X number', 'Writing captions per platform', 'Saving platform versions'],
  brand_qa: ['Loading Brand Brain rules', 'Running the Adriot test', 'Checking the do and don’t lists', 'Writing QA report'],
  analytics: ['Fetching platform metrics (mock)', 'Aggregating by pillar and format', 'Writing insights'],
  portfolio_curator: ['Ranking live pieces by performance', 'Checking asset quality', 'Writing portfolio suggestions'],
};

export function buildAgents(now: number): Agent[] {
  return AGENT_REGISTRY.map((def, i) => ({
    id: def.id,
    name: def.name,
    role: def.job,
    status: STATUS[def.id],
    enabled: STATUS[def.id] !== 'paused',
    schedule: def.defaultSchedule,
    model: i % 3 === 0 ? 'claude-opus-5-5' : 'claude-sonnet-5-5',
    temperature: def.id === 'script_writer' ? 0.8 : 0.4,
    promptTemplate: `You are the ${def.name} for the Adriot brand.\nRead: ${def.reads.join(', ')}.\nWrite: ${def.writes.join(', ')}.\nNever publish or schedule anything.\n\n{{brand_brain}}\n{{input}}`,
    lastRunAt: iso(now - (i + 1) * 3 * 3600_000),
    nextRunAt: def.defaultSchedule === 'On demand' ? undefined : iso(now + (i + 1) * 2 * 3600_000),
  }));
}

function logs(rng: Rng, agentId: AgentId, start: number, failed: boolean): LogLine[] {
  const lines: LogLine[] = LOG_SCRIPT[agentId].map((msg, i) => ({
    t: iso(start + i * rng.int(2, 9) * 1000),
    level: rng.next() > 0.88 ? 'warn' : 'info',
    msg,
  }));
  if (failed) lines.push({ t: iso(start + 60_000), level: 'error', msg: 'Platform API timeout (mock). Will retry next run.' });
  return lines;
}

export function buildRuns(rng: Rng, now: number, touchable: string[]): AgentRun[] {
  const runs: AgentRun[] = [];
  for (let i = 0; i < 100; i++) {
    const agentId = AGENT_REGISTRY[i % AGENT_REGISTRY.length].id;
    const start = now - Math.floor(i / 8) * 0.9 * DAY - rng.int(1, 20) * 3600_000;
    const isLatest = i < 8;
    const running = isLatest && STATUS[agentId] === 'running';
    const failed = (isLatest && STATUS[agentId] === 'failed') || (!isLatest && rng.next() > 0.92);
    runs.push({
      id: rng.id('run'),
      agentId,
      startedAt: iso(start),
      finishedAt: running ? undefined : iso(start + rng.int(20, 240) * 1000),
      status: running ? 'running' : failed ? 'failed' : 'success',
      summary: failed ? 'Run failed: platform API timeout' : running ? 'In progress…' : rng.pick(SUMMARY[agentId]),
      logs: logs(rng, agentId, start, failed),
      touchedIds: rng.some(touchable, 0, 3),
    });
  }
  return runs.sort((a, b) => b.startedAt.localeCompare(a.startedAt));
}
