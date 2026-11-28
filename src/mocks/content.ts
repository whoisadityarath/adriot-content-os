import type {
  AgentId,
  ContentPiece,
  Idea,
  Owner,
  Platform,
  PlatformVersion,
  PostMetrics,
  QAReport,
  Stage,
  VersionKind,
  AspectRatio,
} from '@/types';
import { agentOwner, OWNER_ADITYA } from '@/lib/constants';
import { FORMATS } from './brand';
import { DAY, iso, type Rng } from './rng';

const STAGE_PLAN: [Stage, number][] = [
  ['idea', 2],
  ['scripting', 2],
  ['ready_to_film', 2],
  ['editing', 3],
  ['repurposing', 2],
  ['brand_qa', 2],
  ['awaiting_approval', 3],
  ['scheduled', 2],
  ['live', 7],
];

const STAGE_OWNER: Record<Stage, Owner> = {
  idea: agentOwner('strategist'),
  scripting: agentOwner('script_writer'),
  ready_to_film: OWNER_ADITYA,
  editing: agentOwner('editor'),
  repurposing: agentOwner('repurposer'),
  brand_qa: agentOwner('brand_qa'),
  awaiting_approval: OWNER_ADITYA,
  scheduled: OWNER_ADITYA,
  live: agentOwner('analytics'),
  archived: OWNER_ADITYA,
};

export function ownerForStage(stage: Stage): Owner {
  return STAGE_OWNER[stage];
}

const KIND: Record<Platform, [VersionKind, AspectRatio]> = {
  instagram: ['reel', '9:16'],
  youtube: ['short', '9:16'],
  linkedin: ['post', '4:5'],
  x: ['thread', '16:9'],
};

export function captionFor(platform: Platform, title: string): string {
  switch (platform) {
    case 'instagram':
      return `${title}.\n\nSave this for your next project and tell me which step surprised you.`;
    case 'youtube':
      return `${title}. In this video I walk through the full workflow, the tools I used and what I would do differently.`;
    case 'linkedin':
      return `${title}.\n\nThree things I learned:\n1. Start from the result.\n2. Keep the team small.\n3. Ship, then polish.\n\nWhat would you add?`;
    case 'x':
      return `${title}. A short thread 🧵\n\n1/ The setup and the goal.\n\n2/ The workflow, step by step.\n\n3/ What I would change next time.`;
  }
}

export function emptyVersion(rng: Rng, platform: Platform, title: string): PlatformVersion {
  const [kind, aspectRatio] = KIND[platform];
  return {
    id: rng.id('ver'),
    platform,
    kind,
    caption: captionFor(platform, title),
    hashtags: platform === 'instagram' ? ['aifilm', 'creativeai', 'studiolife'] : platform === 'linkedin' ? ['AI', 'Founders'] : [],
    aspectRatio,
    assetIds: [],
  };
}

function metricsFor(rng: Rng, platform: Platform, publishedAt: number): PostMetrics {
  const base = rng.int(1_500, 45_000);
  const likes = Math.round(base * (0.03 + rng.next() * 0.05));
  const m: PostMetrics = {
    views: base,
    impressions: Math.round(base * 1.4),
    reach: Math.round(base * 0.85),
    likes,
    comments: Math.round(likes * 0.08),
    shares: Math.round(likes * 0.12),
    saves: Math.round(likes * 0.2),
    followsGained: rng.int(4, 140),
    profileVisits: rng.int(20, 600),
    updatedAt: iso(publishedAt + 2 * DAY),
  };
  if (platform === 'instagram') m.avgViewDurationSec = rng.int(8, 28);
  if (platform === 'youtube') {
    m.watchTimeMin = Math.round(base * 0.4);
    m.avgViewDurationSec = rng.int(20, 95);
    m.ctr = Number((3 + rng.next() * 7).toFixed(1));
    let pct = 100;
    m.retention = Array.from({ length: 11 }, (_, i) => {
      if (i > 0) pct = Math.max(8, pct - rng.int(4, 14));
      return { t: i * 10, pct };
    });
  }
  if (platform === 'x') {
    m.reposts = Math.round(likes * 0.15);
    m.bookmarks = Math.round(likes * 0.25);
  }
  if (platform === 'linkedin') m.reposts = Math.round(likes * 0.05);
  return m;
}

export function buildQA(rng: Rng, createdAt: number): QAReport {
  const checks: QAReport['checks'] = [
    { rule: 'Hook lands in the first 2 seconds', result: rng.next() > 0.25 ? 'pass' : 'warn', fix: 'Open on the final result.' },
    { rule: 'Matches a content pillar', result: 'pass' },
    { rule: 'Voice: casual, not hypey', result: rng.next() > 0.3 ? 'pass' : 'warn', note: 'Uses "game-changer" once.', fix: 'Replace with a concrete number.' },
    { rule: 'No topics from the avoid list', result: 'pass' },
    { rule: 'Captions on every spoken line', result: rng.next() > 0.2 ? 'pass' : 'fail', note: 'Missing captions 0:32–0:38.', fix: 'Re-export captions from the edit.' },
    { rule: 'Clear CTA at the end', result: rng.next() > 0.4 ? 'pass' : 'warn', fix: 'Add a question to drive comments.' },
  ];
  const score = Math.round(
    (checks.reduce((s, c) => s + (c.result === 'pass' ? 1 : c.result === 'warn' ? 0.5 : 0), 0) / checks.length) * 100,
  );
  return { score, checks, createdAt: iso(createdAt) };
}

const SCRIPT = (title: string) =>
  `<h2>Hook</h2><p>${title}. Here is exactly how.</p><h2>Body</h2><p>Start with the problem most people hit. Then walk through the three steps, showing the screen for each.</p><h2>CTA</h2><p>Comment "workflow" and I will send the template.</p>`;

export function buildContent(rng: Rng, now: number, ideas: Idea[]): ContentPiece[] {
  const pieces: ContentPiece[] = [];
  let ideaIdx = 0;
  const stageIndex = (s: Stage) => STAGE_PLAN.findIndex(([x]) => x === s);
  for (const [stage, count] of STAGE_PLAN) {
    for (let k = 0; k < count; k++) {
      const idea = ideas[ideaIdx++];
      const createdAt = now - rng.int(10, 70) * DAY;
      const after = (s: Stage) => stageIndex(stage) >= stageIndex(s);
      const platforms: Platform[] = stage === 'live' ? ['instagram', 'youtube', 'linkedin', 'x'] : idea.platforms;
      const scriptAuthor: AgentId = 'script_writer';
      const versions = after('repurposing') ? platforms.map((p) => emptyVersion(rng, p, idea.title)) : [];
      let approvedAt: string | undefined;
      if (stage === 'scheduled' || stage === 'live' || (stage === 'awaiting_approval' && k === 0)) {
        approvedAt = iso(now - rng.int(1, 3) * DAY);
      }
      if (stage === 'scheduled') {
        const day = now + (k + 1) * 2 * DAY;
        versions.forEach((v, i) => (v.scheduledAt = iso(day + i * 3 * 3600_000)));
      }
      if (stage === 'live') {
        const pub = now - (k * 8 + rng.int(1, 4)) * DAY;
        versions.forEach((v, i) => {
          v.scheduledAt = iso(pub + i * 3600_000);
          v.publishedAt = v.scheduledAt;
          v.externalId = `ext_${v.id}`;
          v.metrics = metricsFor(rng, v.platform, pub);
        });
      }
      const format = FORMATS.find((f) => f.id === idea.formatId);
      pieces.push({
        id: `c${pieces.length + 1}`,
        ideaId: idea.id,
        title: idea.title,
        pillarId: idea.pillarId,
        formatId: idea.formatId,
        stage,
        owner: ownerForStage(stage),
        dueDate: stage === 'live' ? undefined : iso(now + rng.int(1, 14) * DAY),
        health: pieces.length === 6 ? 'blocked' : pieces.length === 8 ? 'failed' : 'on_track',
        approvedAt,
        thumbUrl: `/placeholder/thumb-${(pieces.length % 6) + 1}.svg`,
        brief: {
          goal: 'Grow followers among founders and creative leads; drive saves.',
          audience: 'Founders of small studios and in-house creative teams.',
          hookOptions: [...new Set([idea.hook ?? `${idea.title}.`, `${idea.title}. Here is exactly how.`, 'Most people get this wrong on day one.', 'I tested this so you do not have to.'])].slice(0, 3),
          chosenHook: after('scripting') ? 0 : undefined,
          keyPoints: ['Show the final result first', 'Walk through 3 steps', 'Share one honest mistake'],
        },
        scriptVersions: after('scripting')
          ? Array.from({ length: rng.int(1, 3) }, (_, i) => ({
              id: rng.id('sv'),
              body: SCRIPT(idea.title),
              author: i === 0 ? agentOwner(scriptAuthor) : OWNER_ADITYA,
              createdAt: iso(createdAt + (i + 1) * DAY),
            }))
          : [],
        shotList: after('scripting') && format ? format.shotListTemplate.map((s) => ({ ...s })) : [],
        assetIds: [],
        versions,
        qa: after('brand_qa') ? buildQA(rng, now - DAY) : undefined,
        comments:
          stage === 'awaiting_approval'
            ? [{ id: rng.id('cm'), author: agentOwner('brand_qa'), body: 'QA passed with minor warnings. Captions fixed.', createdAt: iso(now - 5 * 3600_000) }]
            : [],
        activity: [
          { id: rng.id('act'), actor: agentOwner('strategist'), text: 'Promoted from Idea Bank', contentId: `c${pieces.length + 1}`, createdAt: iso(createdAt) },
        ],
        createdAt: iso(createdAt),
        updatedAt: iso(now - rng.int(1, 48) * 3600_000),
      });
    }
  }
  return pieces;
}
