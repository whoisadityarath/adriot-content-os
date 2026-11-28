import type { AgentId } from '@/types';

export interface AgentDefinition {
  id: AgentId;
  name: string;
  job: string;
  reads: string[];
  writes: string[];
  defaultSchedule: string;
}

/** The fixed team of agents. Agents never publish or schedule. */
export const AGENT_REGISTRY: AgentDefinition[] = [
  {
    id: 'trend_scout',
    name: 'Trend Scout',
    job: 'Find trending topics and formats in the niche, per platform',
    reads: ['Brand Brain', 'Platform trends'],
    writes: ['Signals', 'Ideas'],
    defaultSchedule: 'Every 6 hours',
  },
  {
    id: 'strategist',
    name: 'Strategist',
    job: 'Weekly plan; scores and prioritises ideas',
    reads: ['Brand Brain', 'Ideas', 'Analytics'],
    writes: ['Idea scores', 'Weekly plan', 'Pipeline items'],
    defaultSchedule: 'Weekly (Mon 9:00)',
  },
  {
    id: 'script_writer',
    name: 'Script Writer',
    job: 'Hooks, scripts, shot lists, carousel and thread copy',
    reads: ['Brand Brain', 'Brief', 'Formats'],
    writes: ['Scripts', 'Shot lists'],
    defaultSchedule: 'On demand',
  },
  {
    id: 'editor',
    name: 'Editor',
    job: 'Rough cut, captions, b-roll and thumbnails (via Magnific / Canva later)',
    reads: ['Footage', 'Editing style guide'],
    writes: ['Edits', 'Thumbnails'],
    defaultSchedule: 'On demand',
  },
  {
    id: 'repurposer',
    name: 'Repurposer',
    job: 'Turn one piece into per-platform versions',
    reads: ['Master piece', 'Platform rules'],
    writes: ['Platform versions'],
    defaultSchedule: 'On demand',
  },
  {
    id: 'brand_qa',
    name: 'Brand QA',
    job: 'Check drafts against the Brand Brain',
    reads: ['Brand Brain', 'Drafts'],
    writes: ['QA reports'],
    defaultSchedule: 'On new draft',
  },
  {
    id: 'analytics',
    name: 'Analytics',
    job: 'Pull metrics nightly, write insights, feed the Strategist',
    reads: ['Platform data'],
    writes: ['Metrics', 'Insights'],
    defaultSchedule: 'Daily (2:00)',
  },
  {
    id: 'portfolio_curator',
    name: 'Portfolio Curator',
    job: 'Suggest the best work for the portfolio',
    reads: ['Analytics', 'Assets'],
    writes: ['Portfolio suggestions'],
    defaultSchedule: 'Weekly (Sun 18:00)',
  },
];

export const SCHEDULE_PRESETS = [
  'Every hour',
  'Every 6 hours',
  'Daily (2:00)',
  'Daily (9:00)',
  'Weekly (Mon 9:00)',
  'Weekly (Sun 18:00)',
  'On new draft',
  'On demand',
];

export const MODEL_OPTIONS = ['claude-opus-5-5', 'claude-sonnet-5-5', 'claude-haiku-5-5'];

export function agentDef(id: AgentId): AgentDefinition {
  return AGENT_REGISTRY.find((a) => a.id === id)!;
}

export function agentName(id: AgentId): string {
  return agentDef(id).name;
}
