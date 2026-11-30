import type { Idea, IdeaSource, Platform, Signal } from '@/types';
import { FORMATS } from './brand';
import { DAY, iso, type Rng } from './rng';

// [title, pillarId, formatId, experiment number]. The first 25 become pipeline pieces.
const IDEAS: [string, string, string, number][] = [
  ['I gave AI agents my agency for 30 days', 'p_build', 'f_experiment', 31],
  ["I built an app with zero coding. Here's what happened", 'p_build', 'f_the_build', 26],
  ['My content OS runs on 8 AI agents', 'p_build', 'f_agent_cam', 30],
  ['Day 4 of the agent experiment: 40 hooks', 'p_build', 'f_x_log', 31],
  ['The 5-step system behind my content OS', 'p_build', 'f_li_framework', 30],
  ['We lost a client over one WhatsApp message', 'p_business', 'f_li_story', 21],
  ['How I priced my first ₹1 lakh AI project', 'p_business', 'f_li_deal', 29],
  ['I pitched 20 brands in 14 days from Bhubaneswar', 'p_business', 'f_experiment', 21],
  ["I ran my family's FMCG distribution for a week", 'p_ground', 'f_ground_truth', 19],
  ['This boring business taught me more than any course', 'p_ground', 'f_take', 19],
  ['11 retailers, 1 truck, 1 morning in the godown', 'p_ground', 'f_day', 19],
  ['My family business vs my AI business: which makes more?', 'p_ground', 'f_receipts', 23],
  ['How I made an AI film for an international award', 'p_make', 'f_behind_make', 22],
  ['A client shoot in 4 hours: tools, mistakes, cost', 'p_make', 'f_behind_make', 22],
  ['I asked Bhubaneswar shop owners about their dreams', 'p_roam', 'f_street', 25],
  ['I tried to run my studio from 3 cities in 10 days', 'p_roam', 'f_experiment', 24],
  ['What I got wrong at 23', 'p_think', 'f_still_yt', 27],
  ['Experiment 27 failed. Here is why', 'p_think', 'f_still_reel', 27],
  ['Everything I tried in November', 'p_think', 'f_monthly', 30],
  ['I tried to digitise our godown in 30 days', 'p_ground', 'f_ground_truth', 23],
  ['Social Alchemy Lab: brief to delivery in 6 days', 'p_business', 'f_li_case', 21],
  ['I shipped 3 apps in 30 days without writing code', 'p_build', 'f_experiment', 26],
  ['One shoot, five platforms: how we re-cut it', 'p_make', 'f_carousel', 22],
  ['What 30 days of retailer visits taught me', 'p_ground', 'f_li_data', 19],
  ['Being 23 and running 7 things at once', 'p_think', 'f_x_thread', 28],
  ['Voice note to script: my 10-minute pipeline', 'p_build', 'f_agent_cam', 30],
  ['Agency or product? Building both. A or B?', 'p_business', 'f_x_either', 29],
  ['My agency revenue, month by month', 'p_business', 'f_x_receipt', 29],
  ['The failed pitch that fixed our pricing', 'p_business', 'f_receipts', 21],
  ['Getting paid on time: ledger vs invoices', 'p_ground', 'f_x_ground', 23],
  ['AI for metaphors, never for fake results', 'p_make', 'f_take', 22],
  ['My ₹0 lighting setup for a talking head', 'p_make', 'f_receipts', 22],
  ['What AI still cannot do on a film set', 'p_make', 'f_x_oneliner', 22],
  ['The chai stall owner who out-planned my agency', 'p_roam', 'f_street', 25],
  ['Godown, shoot, app build: one day', 'p_roam', 'f_day', 24],
  ['What a Tier-2 city teaches you about business', 'p_roam', 'f_li_story', 24],
  ['Should I do an MBA? Running the numbers', 'p_think', 'f_still_reel', 28],
  ['Why I log every experiment in public', 'p_think', 'f_x_article', 30],
  ['100 days of the Log', 'p_think', 'f_li_milestone', 30],
  ['Curious over certain', 'p_think', 'f_x_oneliner', 28],
];

const HOOKS = [
  "I'm 23 and I run 7 businesses. Here's what nobody tells you about distribution.",
  'This boring business taught me more than any course.',
  "Experiment 27 failed. Here's why.",
  'My family’s business vs my AI business: which one makes more?',
  'We lost a client over one WhatsApp message.',
  'I tracked every rupee for 30 days.',
];

const SIGNAL_SUMMARIES = [
  '"I tried X for 30 days" reels with a scoreboard are rising',
  'Build-in-public posts with revenue screenshots get high bookmarks',
  'Tier-2 India business stories are getting shared in DMs',
  'AI agent demo reels with screen recordings are trending',
  'Founder failure posts are outperforming tips on LinkedIn',
  'Boring-business breakdowns are getting saves',
];

export const ideaPlatforms = (formatId: string): Platform[] => FORMATS.find((f) => f.id === formatId)?.platforms ?? ['instagram'];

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
  const sources: IdeaSource[] = ['trend_scout', 'strategist', 'aditya', 'aditya', 'repurposed'];
  return IDEAS.map(([title, pillarId, formatId, exp], i) => {
    const trend = rng.int(35, 98);
    const brand = rng.int(55, 98);
    const history = rng.int(30, 95);
    const source = rng.pick(sources);
    return {
      id: rng.id('idea'),
      title,
      hook: rng.next() > 0.3 ? rng.pick(HOOKS) : undefined,
      notes: rng.next() > 0.6 ? 'One real number on screen in the first second.' : undefined,
      pillarId,
      experimentId: `exp_${exp}`,
      source,
      platforms: ideaPlatforms(formatId),
      formatId,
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
  const extra: [string, string, string, number][] = [
    ['I let AI agents answer my retailers for a day', 'p_ground', 'f_receipts', 30],
    ['Rating 5 AI video tools on a real client brief', 'p_make', 'f_take', 22],
    ['One retailer, one week, every number', 'p_ground', 'f_li_data', 19],
    ['The agents vs me: who writes better hooks?', 'p_build', 'f_x_either', 31],
    ['What ₹6,200 of AI tools did for my agency', 'p_business', 'f_receipts', 31],
    ['Day 9 of the agent experiment', 'p_build', 'f_x_log', 31],
  ];
  return Array.from({ length: count }, () => {
    const trend = rng.int(70, 99);
    const brand = rng.int(55, 95);
    const history = rng.int(40, 90);
    const [title, pillarId, formatId, exp] = rng.pick(extra);
    return {
      id: rng.id('idea'),
      title,
      hook: rng.pick(HOOKS),
      pillarId,
      experimentId: `exp_${exp}`,
      source: 'trend_scout' as const,
      platforms: ideaPlatforms(formatId),
      formatId,
      score: { total: Math.round(trend * 0.4 + brand * 0.35 + history * 0.25), trend, brand, history },
      effort: rng.pick(['S', 'M', 'L'] as const),
      status: 'new' as const,
      signalIds: signals.map((s) => s.id),
      createdAt: iso(now),
    };
  });
}

