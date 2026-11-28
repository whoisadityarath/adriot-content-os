import type { Idea, IdeaSource, Platform, Signal } from '@/types';
import { PILLARS, FORMATS } from './brand';
import { DAY, iso, type Rng } from './rng';

const TITLES = [
  'I made a full ad in 4 hours with AI',
  'The 5 tools that run my studio',
  'Why most AI videos look cheap',
  'How we price AI production work',
  'Building a studio with 5 people',
  'What I would do with zero budget',
  'AI storyboard to final cut in one day',
  'The client call that changed our pitch',
  'Lighting a talking head for AI upscaling',
  'My weekly content system, fully shown',
  'Three prompts I use every single day',
  'Breaking down a viral AI short',
  'How to brief an AI editor',
  'Founder mornings: what actually works',
  'Turning one video into 12 posts',
  'What AI still cannot do in film',
  'Hiring my first editor: lessons',
  'Cheap camera, cinematic AI grade',
  'The real cost of an AI music video',
  'From idea to post in 90 minutes',
  'Why I stopped chasing trends',
  'Behind the build: our new studio wall',
  'Client asked for AI. Here is what we shipped',
  'Thumbnail tests: what won and why',
  'How I plan a month of content in 2 hours',
  'AI b-roll that does not feel fake',
  'The pitch deck we use for brands',
  'Sound design tricks for short videos',
  'What 30 days of daily posting taught me',
  'Our studio tech stack in 2026',
  'Making a product film with no product',
  'How we QA AI output before clients see it',
  'Saying no to a big client',
  'Scripting hooks that hold for 3 seconds',
  'AI avatars: where they help and hurt',
  'One shot, five platforms',
  'Mistakes I made in year one',
  'How we keep brand voice with AI writers',
  'Colour grading AI footage to match camera',
  'A day in the studio, start to finish',
];

const HOOKS = [
  'Stop scrolling if you still edit everything by hand.',
  'This took 4 hours. It used to take 4 weeks.',
  'Most people get this wrong on day one.',
  'Here is the exact workflow, step by step.',
  'I tested this so you do not have to.',
];

const SIGNAL_SUMMARIES = [
  'Breakdown videos of AI ads are trending in the niche',
  'Behind-the-scenes studio posts get high saves',
  '"How I priced it" posts get strong reply rates',
  'Short AI film tutorials rising in search',
  'Threads with workflow screenshots get bookmarked',
  'Founder honesty posts performing on LinkedIn',
];

export function buildSignals(rng: Rng, now: number): Signal[] {
  const platforms: Platform[] = ['instagram', 'youtube', 'linkedin', 'x'];
  return Array.from({ length: 18 }, (_, i) => {
    const platform = platforms[i % 4];
    return {
      id: rng.id('sig'),
      platform,
      sourceUrl: `https://example.com/${platform}/post-${i + 1}`,
      summary: SIGNAL_SUMMARIES[i % SIGNAL_SUMMARIES.length],
      metric: rng.pick([
        { label: 'Views (48h)', value: rng.int(40_000, 900_000) },
        { label: 'Saves', value: rng.int(800, 22_000) },
        { label: 'Search growth %', value: rng.int(20, 240) },
      ]),
      detectedAt: iso(now - rng.int(1, 20) * DAY + rng.int(0, 23) * 3600_000),
    };
  });
}

export function buildIdeas(rng: Rng, now: number, signals: Signal[]): Idea[] {
  const sources: IdeaSource[] = ['trend_scout', 'trend_scout', 'strategist', 'aditya', 'repurposed'];
  const platforms: Platform[] = ['instagram', 'youtube', 'linkedin', 'x'];
  return TITLES.map((title, i) => {
    const trend = rng.int(35, 98);
    const brand = rng.int(45, 98);
    const history = rng.int(30, 95);
    const source = rng.pick(sources);
    return {
      id: rng.id('idea'),
      title,
      hook: rng.next() > 0.2 ? rng.pick(HOOKS) : undefined,
      notes: rng.next() > 0.6 ? 'Could pair with a carousel version for LinkedIn.' : undefined,
      pillarId: PILLARS[i % PILLARS.length].id,
      source,
      platforms: rng.some(platforms, 1, 4),
      formatId: rng.pick(FORMATS).id,
      score: { total: Math.round(trend * 0.4 + brand * 0.35 + history * 0.25), trend, brand, history },
      effort: rng.pick(['S', 'M', 'L'] as const),
      status: i < 25 ? 'promoted' : i > 37 ? 'archived' : 'new',
      signalIds: source === 'trend_scout' ? rng.some(signals, 1, 3).map((s) => s.id) : [],
      createdAt: iso(now - rng.int(1, 40) * DAY),
    };
  });
}

/** Ideas produced by a simulated Trend Scout run. */
export function newTrendIdeas(rng: Rng, now: number, signals: Signal[], count: number): Idea[] {
  const extra = [
    'AI ad remake challenge: 1 hour vs 1 day',
    'The prompt template behind our last client film',
    'What brands ask for when they say "AI content"',
    'Rating 5 new AI video tools honestly',
    'How to storyboard with AI in 20 minutes',
    'Before and after: AI grade on phone footage',
  ];
  return Array.from({ length: count }, () => {
    const trend = rng.int(70, 99);
    const brand = rng.int(55, 95);
    const history = rng.int(40, 90);
    return {
      id: rng.id('idea'),
      title: rng.pick(extra),
      hook: rng.pick(HOOKS),
      pillarId: rng.pick(PILLARS).id,
      source: 'trend_scout' as const,
      platforms: rng.some(['instagram', 'youtube', 'linkedin', 'x'] as Platform[], 1, 3),
      formatId: rng.pick(FORMATS).id,
      score: { total: Math.round(trend * 0.4 + brand * 0.35 + history * 0.25), trend, brand, history },
      effort: rng.pick(['S', 'M', 'L'] as const),
      status: 'new' as const,
      signalIds: signals.map((s) => s.id),
      createdAt: iso(now),
    };
  });
}
