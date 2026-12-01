// The Brain: how the agents, the Brand Brain and the owner connect.
// Pure data + helpers so the animation and panels stay simple and testable.
import type { AgentId, Pillar } from '@/types';

export type NodeId = AgentId | 'core' | 'you';

export interface BrainNode {
  id: NodeId;
  label: string;
  /** Position in a 0–1 square; the canvas scales it. */
  x: number;
  y: number;
}

export interface BrainEdge {
  from: NodeId;
  to: NodeId;
  /** What travels along this connection. */
  label: string;
}

const ring = (deg: number, rx = 0.36, ry = 0.33) => {
  const a = (deg * Math.PI) / 180;
  return { x: 0.5 + rx * Math.cos(a), y: 0.5 + ry * Math.sin(a) };
};

/** Agents sit around the Brand Brain in pipeline order; you sit at the bottom. */
export const BRAIN_NODES: BrainNode[] = [
  { id: 'core', label: 'Brand Brain', x: 0.5, y: 0.47 },
  { id: 'trend_scout', label: 'Trend Scout', ...ring(205) },
  { id: 'strategist', label: 'Strategist', ...ring(250) },
  { id: 'script_writer', label: 'Script Writer', ...ring(295) },
  { id: 'editor', label: 'Editor', ...ring(340) },
  { id: 'repurposer', label: 'Repurposer', ...ring(25) },
  { id: 'brand_qa', label: 'Brand QA', ...ring(65) },
  { id: 'portfolio_curator', label: 'Portfolio Curator', ...ring(115) },
  { id: 'analytics', label: 'Analytics', ...ring(160) },
  { id: 'you', label: 'You', x: 0.5, y: 0.93 },
];

const AGENT_IDS = BRAIN_NODES.map((n) => n.id).filter((id): id is AgentId => id !== 'core' && id !== 'you');

export const BRAIN_EDGES: BrainEdge[] = [
  // The work chain
  { from: 'trend_scout', to: 'strategist', label: 'signals and ideas' },
  { from: 'strategist', to: 'script_writer', label: 'brief' },
  { from: 'script_writer', to: 'editor', label: 'script and shot list' },
  { from: 'editor', to: 'repurposer', label: 'final cut' },
  { from: 'repurposer', to: 'brand_qa', label: 'platform drafts' },
  { from: 'brand_qa', to: 'script_writer', label: 'fix request' },
  { from: 'brand_qa', to: 'you', label: 'ready for approval' },
  { from: 'analytics', to: 'strategist', label: 'insights' },
  { from: 'analytics', to: 'portfolio_curator', label: 'top performers' },
  { from: 'portfolio_curator', to: 'you', label: 'portfolio picks' },
  // Building the identity: every agent reads the Brand Brain, some propose updates
  ...AGENT_IDS.map((id) => ({ from: 'core' as NodeId, to: id, label: 'brand rules' })),
  { from: 'analytics', to: 'core', label: 'what works' },
  { from: 'strategist', to: 'core', label: 'pillar suggestion' },
  { from: 'brand_qa', to: 'core', label: 'rule gap' },
  { from: 'you', to: 'core', label: 'brand edits' },
];

export const nodeById = (id: NodeId) => BRAIN_NODES.find((n) => n.id === id)!;

/** What each agent is busy with, cycled while it runs. */
export const AGENT_TASKS: Record<AgentId, string[]> = {
  trend_scout: ['Scanning X for topics', 'Scanning Instagram Reels', 'Scoring signals'],
  strategist: ['Scoring ideas against pillars', 'Drafting the weekly plan', 'Writing an experiment brief'],
  script_writer: ['Packaging: title, thumbnail, hook', 'Writing the beat sheet', 'Building the shot list'],
  editor: ['Cutting the rough edit', 'Burning in captions', 'Picking 5 reel cuts'],
  repurposer: ['Writing platform captions', 'Re-cutting for vertical', 'Drafting the X thread'],
  brand_qa: ['Running the brand test', 'Checking the do and don’t lists', 'Scoring a draft'],
  analytics: ['Syncing platform metrics', 'Comparing pillars', 'Writing insights'],
  portfolio_curator: ['Ranking live pieces', 'Writing case-study blurbs'],
};

export interface BrainMessage {
  id: number;
  from: NodeId;
  to: NodeId;
  text: string;
  at: number;
}

const pick = <T,>(list: T[], r: number) => list[Math.floor(r * list.length) % list.length];

/**
 * Picks the next simulated hand-off. Edges from busy agents come up more often;
 * paused agents send nothing. `rand` is injectable for tests.
 */
export function nextMessage(
  id: number,
  busy: Partial<Record<NodeId, 'running' | 'idle' | 'failed' | 'paused'>>,
  pillars: Pick<Pillar, 'name'>[],
  rand: () => number = Math.random,
  now = Date.now(),
): BrainMessage {
  const live = BRAIN_EDGES.filter((e) => busy[e.from] !== 'paused');
  const weighted = live.flatMap((e) => (busy[e.from] === 'running' ? [e, e, e] : [e]));
  const edge = pick(weighted.length ? weighted : BRAIN_EDGES, rand());
  const pillar = pillars.length ? pick(pillars, rand()).name : 'a new pillar';
  const subject = edge.label === 'brand rules' ? `${edge.label} for ${pillar}` : edge.label === 'pillar suggestion' ? `${edge.label}: ${pillar}` : edge.label;
  return { id, from: edge.from, to: edge.to, text: subject, at: now };
}
