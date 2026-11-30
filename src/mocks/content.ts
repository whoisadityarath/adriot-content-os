import type {
  AgentId,
  AspectRatio,
  ContentPiece,
  Experiment,
  Idea,
  Owner,
  Platform,
  PlatformVersion,
  PostMetrics,
  QAReport,
  Stage,
  VersionKind,
} from '@/types';
import { agentOwner, OWNER_ADITYA } from '@/lib/constants';
import { experimentDay, expCode } from '@/lib/experiments';
import { FORMATS, PILLARS } from './brand';
import { ADRIOT_TEST } from './brand-guide';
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

/** Kind and aspect ratio of a platform version, from the source format. */
function kindFor(platform: Platform, formatId = ''): [VersionKind, AspectRatio] {
  const textOnly = formatId.startsWith('f_x_') || formatId.startsWith('f_li_');
  const long = (FORMATS.find((x) => x.id === formatId)?.lengthSec[1] ?? 0) > 300;
  switch (platform) {
    case 'youtube':
      return long ? ['long_video', '16:9'] : ['short', '9:16'];
    case 'instagram':
      return formatId === 'f_carousel' ? ['carousel', '4:5'] : ['reel', '9:16'];
    case 'linkedin':
      return formatId === 'f_carousel' ? ['carousel', '4:5'] : ['post', textOnly ? '4:5' : '16:9'];
    case 'x':
      return !textOnly || formatId === 'f_x_thread' || formatId === 'f_x_article' ? ['thread', '16:9'] : ['tweet', '16:9'];
  }
}

export interface CaptionContext {
  /** e.g. "EXP 031" */
  code?: string;
  day?: number;
}

/** Draft copy that follows the platform rules in the Brand Brain. */
export function captionFor(platform: Platform, title: string, ctx: CaptionContext = {}): string {
  const code = ctx.code ?? 'EXP 000';
  const day = ctx.day ?? 1;
  switch (platform) {
    case 'instagram':
      return `${title}.\n\n${code} · day ${day}. The plan looked simple on paper.\nDay 3 it broke.\nOne number changed my mind: ₹42,000.\nHere is what I did next, and what still didn’t work.\n\nComment "LOG" and I’ll send you the scoreboard.`;
    case 'youtube':
      return `${title}. ${code}: the bet, the scoreboard and the honest result.\n\n00:00 · THE HOOK\n00:30 · 01 · THE BET\n01:30 · 02 · DAY 1\n04:30 · 03 · THE STRUGGLE\n09:00 · 04 · THE RESULT\n11:00 · 05 · THE STILL`;
    case 'linkedin':
      return `${title}.\n\nIt cost us more than money.\n\n${code}, day ${day}.\nThe brief was clear.\nThe follow-up was not.\nWe went quiet for 4 days.\nThe client did not.\n\nWhat I changed:\n1. One owner per client.\n2. Replies within 24 hours.\n3. Numbers in every update.\n\nStill figuring this out. How do you keep clients in the loop?`;
    case 'x':
      return `${code.toLowerCase()} · day ${day}\n\n${title.toLowerCase()}.\n\none number: ₹42,000 spent, 11 retailers.\n\nwhat didn’t work: the plan i made on day 1.\n\nstill figuring out where the line is.`;
  }
}

const HASHTAGS: Record<Platform, string[]> = {
  instagram: ['buildinpublic', 'bhubaneswar', 'aiagents', 'founderlife'],
  youtube: [],
  linkedin: ['buildinpublic'],
  x: [],
};

export function emptyVersion(rng: Rng, platform: Platform, title: string, opts: { formatId?: string } & CaptionContext = {}): PlatformVersion {
  const [kind, aspectRatio] = kindFor(platform, opts.formatId);
  return {
    id: rng.id('ver'),
    platform,
    kind,
    caption: captionFor(platform, title, opts),
    hashtags: [...HASHTAGS[platform]],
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

/** Brand QA runs the Adriot test plus the writing and video don'ts. */
export function buildQA(rng: Rng, createdAt: number): QAReport {
  const r = (pass: number, miss: 'warn' | 'fail' = 'warn') => (rng.next() < pass ? 'pass' : miss);
  const checks: QAReport['checks'] = [
    { rule: ADRIOT_TEST[0], result: 'pass' },
    { rule: ADRIOT_TEST[1], result: r(0.75, 'fail'), note: 'No number in the first 5 seconds.', fix: 'Put the scoreboard number on screen in JetBrains Mono.' },
    { rule: ADRIOT_TEST[2], result: r(0.8), note: 'Two orange words on the thumbnail plus an orange tag.', fix: 'Keep one orange word; make the tag Bone.' },
    { rule: ADRIOT_TEST[3], result: r(0.85), note: 'Reads like a generic AI explainer.', fix: 'Add a Bhubaneswar or godown shot in the first 10 seconds.' },
    { rule: ADRIOT_TEST[4], result: r(0.7, 'fail'), note: 'Only wins are shown.', fix: 'Add one honest line about what didn’t work.' },
    { rule: 'Hook in the first 2 seconds (no "Hey guys, welcome back")', result: r(0.8), fix: 'Start mid-action with a text hook on screen.' },
    { rule: 'No jargon or engagement bait', result: r(0.85), note: 'Uses "leverage" once.', fix: 'Say "use" instead.' },
    { rule: 'Captions on every reel, clear of face and buttons', result: r(0.8, 'fail'), note: 'Captions missing 0:32–0:38.', fix: 'Re-export captions from the edit.' },
  ];
  const score = Math.round(
    (checks.reduce((s, c) => s + (c.result === 'pass' ? 1 : c.result === 'warn' ? 0.5 : 0), 0) / checks.length) * 100,
  );
  return { score, checks, createdAt: iso(createdAt) };
}

/** A beat sheet, not a word-for-word script (Brand Guidelines §6). */
export const SCRIPT = (title: string, code = 'EXP 000') =>
  `<h2>Hook</h2><p>${title}. Start mid-action. ${code} tag on screen with the sound sting.</p><h2>Stakes</h2><p>The goal, the rules, the budget in rupees and the clock in days. Scoreboard appears.</p><h2>Three beats</h2><ol><li>The naive plan and the first win.</li><li>The setback, with the real number.</li><li>What I changed.</li></ol><h2>Result</h2><p>The honest outcome, including what didn’t work.</p><h2>Lesson</h2><p>One THINK line about being in my 20s. Instrument Serif on screen.</p>`;

export function buildContent(rng: Rng, now: number, ideas: Idea[], experiments: Experiment[]): ContentPiece[] {
  const pieces: ContentPiece[] = [];
  let ideaIdx = 0;
  const stageIndex = (s: Stage) => STAGE_PLAN.findIndex(([x]) => x === s);
  for (const [stage, count] of STAGE_PLAN) {
    for (let k = 0; k < count; k++) {
      const idea = ideas[ideaIdx++];
      const createdAt = now - rng.int(10, 70) * DAY;
      const after = (s: Stage) => stageIndex(stage) >= stageIndex(s);
      const scriptAuthor: AgentId = 'script_writer';
      const exp = experiments.find((e) => e.id === idea.experimentId);
      const code = exp ? expCode(exp.number) : undefined;
      const ctx = { formatId: idea.formatId, code, day: exp ? experimentDay(exp, now) : undefined };
      const versions = after('repurposing') ? idea.platforms.map((p) => emptyVersion(rng, p, idea.title, ctx)) : [];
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
      const pillar = PILLARS.find((p) => p.id === idea.pillarId)?.name ?? '';
      pieces.push({
        id: `c${pieces.length + 1}`,
        ideaId: idea.id,
        title: idea.title,
        pillarId: idea.pillarId,
        experimentId: idea.experimentId,
        formatId: idea.formatId,
        stage,
        owner: ownerForStage(stage),
        dueDate: stage === 'live' ? undefined : iso(now + rng.int(1, 14) * DAY),
        health: pieces.length === 6 ? 'blocked' : pieces.length === 8 ? 'failed' : 'on_track',
        approvedAt,
        thumbUrl: `/placeholder/thumb-${(pieces.length % 6) + 1}.svg`,
        brief: {
          goal: `Show how ${code ?? 'the experiment'} is going with one real number. Earn shares from people who want to build something.`,
          audience: '18–28 year olds in India and abroad who want to build something but don’t know which thing yet.',
          hookOptions: [...new Set([idea.hook ?? `${idea.title}.`, `${idea.title}. Here’s what happened.`, 'I tracked every rupee for 30 days.'])].slice(0, 3),
          chosenHook: after('scripting') ? 0 : undefined,
          keyPoints: [
            `Experiment tag in the first 3 seconds: ${code ?? 'EXP ???'} · ${pillar}`,
            'One real number or receipt',
            'One honest line about what didn’t work',
            'End with one THINK line',
          ],
        },
        scriptVersions: after('scripting')
          ? Array.from({ length: rng.int(1, 3) }, (_, i) => ({
              id: rng.id('sv'),
              body: SCRIPT(idea.title, code),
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
            ? [{ id: rng.id('cm'), author: agentOwner('brand_qa'), body: 'Adriot test passed with warnings. Added one honest line about what didn’t work.', createdAt: iso(now - 5 * 3600_000) }]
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
