import type { AccountSnapshot, Insight, Platform } from '@/types';
import { createRng, DAY, iso, type Rng } from './rng';

const START: Record<Platform, [number, number]> = {
  instagram: [1800, 0.012],
  youtube: [420, 0.016],
  linkedin: [2600, 0.008],
  x: [650, 0.01],
};

/** 90 days of daily snapshots per platform with a gentle compounding growth curve. */
export function buildSnapshots(rng: Rng, now: number): AccountSnapshot[] {
  const out: AccountSnapshot[] = [];
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);
  for (const platform of Object.keys(START) as Platform[]) {
    const growth = START[platform][1];
    let followers = START[platform][0];
    for (let d = 89; d >= 0; d--) {
      const date = today.getTime() - d * DAY;
      followers = Math.round(followers * (1 + growth * (0.4 + rng.next())));
      const views = Math.round(followers * (0.6 + rng.next() * 2.4));
      out.push({ platform, date: iso(date), followers, views, engagements: Math.round(views * (0.03 + rng.next() * 0.05)) });
    }
  }
  return out;
}

export function buildInsights(rng: Rng, now: number): Insight[] {
  const items: Omit<Insight, 'id' | 'createdAt'>[] = [
    { platform: 'instagram', text: 'Hooks under 2s keep 18% more viewers on Reels.', evidence: 'Last 12 Reels, 3s retention' },
    { platform: 'youtube', text: 'Breakdowns get 2.3× the watch time of explainers.', evidence: '6 Shorts vs 5 Shorts, 28 days' },
    { platform: 'linkedin', text: 'Posts with a personal story get 41% more comments.', evidence: '14 posts, 90 days' },
    { platform: 'x', text: 'Threads with screenshots get 3× the bookmarks.', evidence: '9 threads, 60 days' },
    { text: 'The "AI Creative Production" pillar drives most new followers.', evidence: 'Follows by pillar, 28 days' },
    { platform: 'instagram', text: 'Posting at 7pm IST beats 12pm by 26% reach.', evidence: 'Posting time test, 4 weeks' },
    { text: 'Behind-the-build posts get the most saves per view.', evidence: 'Saves / views, all platforms' },
    { platform: 'youtube', text: 'Thumbnails with a face get 1.6% higher CTR.', evidence: 'A/B on 4 videos' },
    { platform: 'linkedin', text: 'Carousels outperform text posts on reach.', evidence: '8 carousels vs 10 text posts' },
    { text: 'Weekly output dropped last week; growth slowed 2 days later.', evidence: 'Posts vs follower delta' },
  ];
  return items.map((it, i) => ({ ...it, id: rng.id('ins'), createdAt: iso(now - i * 2 * DAY) }));
}

/** Weekday (0=Mon) × hour engagement heatmap, deterministic per platform. */
export function buildHeatmap(platform: Platform | 'all'): number[][] {
  const seed = { all: 7, instagram: 11, youtube: 13, linkedin: 17, x: 19 }[platform];
  const rng = createRng(seed);
  const peak = { all: 19, instagram: 19, youtube: 17, linkedin: 9, x: 13 }[platform];
  return Array.from({ length: 7 }, (_, day) =>
    Array.from({ length: 24 }, (_, h) => {
      const dist = Math.min(Math.abs(h - peak), 24 - Math.abs(h - peak));
      const weekend = day >= 5 ? (platform === 'linkedin' ? 0.4 : 1.1) : 1;
      const night = h < 6 ? 0.15 : 1;
      return Math.round(Math.max(0, 100 - dist * 11 + rng.int(-12, 12)) * weekend * night);
    }),
  );
}
