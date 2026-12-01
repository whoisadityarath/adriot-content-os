import type {
  AccountSnapshot,
  ActivityEvent,
  Agent,
  AgentRun,
  AppNotification,
  Asset,
  BrandBrain,
  BrandVersion,
  ContentPiece,
  Experiment,
  Idea,
  Insight,
  PortfolioItem,
  Settings,
  Signal,
} from '@/types';
import { agentOwner, OWNER_ADITYA } from '@/lib/constants';
import { buildAgents, buildRuns } from './agents';
import { buildInsights, buildSnapshots } from './analytics';
import { buildAssets } from './assets';
import { buildBrandBrain, buildBrandHistory } from './brand-guide';
import { buildContent } from './content';
import { buildExperiments } from './experiments';
import { buildIdeas, buildSignals } from './ideas';
import { createRng, DAY, iso, seedNow } from './rng';

/** Which workspace a database belongs to. */
export interface WorkspaceMeta {
  id: string;
  name: string;
  kind: 'demo' | 'blank';
}

export const DEMO_WORKSPACE: WorkspaceMeta = { id: 'adriot', name: 'Adriot', kind: 'demo' };

/** Shape of the mock "database" (one per workspace). Only the mock repositories read this. */
export interface MockDb {
  workspace: WorkspaceMeta;
  seededAt: string;
  experiments: Experiment[];
  signals: Signal[];
  ideas: Idea[];
  content: ContentPiece[];
  assets: Asset[];
  snapshots: AccountSnapshot[];
  agents: Agent[];
  runs: AgentRun[];
  insights: Insight[];
  brand: BrandBrain;
  brandHistory: BrandVersion[];
  portfolio: PortfolioItem[];
  settings: Settings;
  notifications: AppNotification[];
  feed: ActivityEvent[];
}

export const SEED = 20261128;

export function buildSeed(now: number = seedNow()): MockDb {
  const rng = createRng(SEED);
  const signals = buildSignals(rng, now);
  const ideas = buildIdeas(rng, now, signals);
  const experiments = buildExperiments(now);
  const content = buildContent(rng, now, ideas, experiments);
  const assets = buildAssets(rng, now, content);
  const live = content.filter((c) => c.stage === 'live');

  const feed: ActivityEvent[] = [
    { id: 'f1', actor: agentOwner('trend_scout'), text: 'Trend Scout added 6 ideas from X: "I tried X for 30 days" posts are rising', createdAt: iso(now - 20 * 60_000) },
    { id: 'f2', actor: agentOwner('editor'), text: 'Editor finished a rough cut', contentId: content[8].id, createdAt: iso(now - 50 * 60_000) },
    { id: 'f3', actor: agentOwner('brand_qa'), text: 'Brand QA scored a draft 88/100', contentId: content[11].id, createdAt: iso(now - 2 * 3600_000) },
    { id: 'f4', actor: agentOwner('analytics'), text: 'Analytics run failed: platform API timeout', createdAt: iso(now - 3 * 3600_000) },
    { id: 'f5', actor: agentOwner('repurposer'), text: 'Repurposer created 4 platform versions', contentId: content[9].id, createdAt: iso(now - 5 * 3600_000) },
    { id: 'f6', actor: OWNER_ADITYA, text: 'Aditya approved a piece', contentId: content[13].id, createdAt: iso(now - 8 * 3600_000) },
    { id: 'f7', actor: agentOwner('strategist'), text: 'Strategist built this week’s plan', createdAt: iso(now - 26 * 3600_000) },
  ];

  return {
    workspace: DEMO_WORKSPACE,
    seededAt: iso(now),
    experiments,
    signals,
    ideas,
    content,
    assets,
    snapshots: buildSnapshots(rng, now),
    agents: buildAgents(now),
    runs: buildRuns(rng, now, [...ideas.slice(0, 10).map((i) => i.id), ...content.slice(0, 10).map((c) => c.id)]),
    insights: buildInsights(rng, now),
    brand: buildBrandBrain(now),
    brandHistory: buildBrandHistory(now),
    portfolio: live.slice(0, 4).map((c, i) => ({
      contentId: c.id,
      section: i < 2 ? 'featured' : i === 2 ? 'videos' : 'writing',
      order: i,
      blurb: 'The bet, what happened and the honest result, with the real numbers.',
      visible: true,
    })),
    settings: {
      accounts: [
        { platform: 'instagram', state: 'connected', lastSyncAt: iso(now - 3 * 3600_000) },
        { platform: 'youtube', state: 'connected', lastSyncAt: iso(now - 5 * 3600_000) },
        { platform: 'linkedin', state: 'expired', lastSyncAt: iso(now - 4 * DAY) },
        { platform: 'x', state: 'not_connected' },
      ],
      integrations: [
        { id: 'notion', name: 'Notion', connected: false },
        { id: 'canva', name: 'Canva', connected: true },
        { id: 'magnific', name: 'Magnific', connected: true },
        { id: 'gdrive', name: 'Google Drive', connected: false },
        { id: 'zapier', name: 'Zapier', connected: false },
      ],
      team: [
        { id: 'aditya', name: 'Aditya', role: 'owner' },
        { id: 'u_editor', name: 'Studio Editor', role: 'editor' },
        { id: 'u_designer', name: 'Designer', role: 'editor' },
        { id: 'u_writer', name: 'Writer', role: 'editor' },
        { id: 'u_ops', name: 'Ops Assistant', role: 'viewer' },
      ],
      notifications: { approval_needed: true, agent_failed: true, post_live: true, milestone: true },
      weeklyTargets: { instagram: 4, youtube: 2, linkedin: 3, x: 5 },
      simulateErrors: false,
    },
    notifications: [
      { id: 'n1', kind: 'approval_needed', text: '2 drafts are waiting for your approval', href: '/approvals', createdAt: iso(now - 40 * 60_000), read: false },
      { id: 'n2', kind: 'agent_failed', text: 'Analytics run failed', href: '/agents/analytics', createdAt: iso(now - 3 * 3600_000), read: false },
      { id: 'n3', kind: 'post_live', text: 'A post went live on Instagram', href: `/content/${live[0].id}`, createdAt: iso(now - DAY), read: true },
      { id: 'n4', kind: 'milestone', text: 'LinkedIn passed 3,000 followers', href: '/analytics/linkedin', createdAt: iso(now - 2 * DAY), read: true },
    ],
    feed,
  };
}
