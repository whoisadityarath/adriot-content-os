import type { Platform, PostMetrics } from '@/types';
import { formatCompact, formatDuration, formatPercent } from '@/lib/utils/format';

export interface MetricDef {
  key: string;
  label: string;
  get: (m: PostMetrics) => number | undefined;
  /** How values combine across posts. */
  agg: 'sum' | 'avg';
  format?: (n: number) => string;
}

const eng = (m: PostMetrics) => (m.likes ?? 0) + (m.comments ?? 0) + (m.reposts ?? 0) + (m.bookmarks ?? 0);

export const PLATFORM_METRICS: Record<Platform, MetricDef[]> = {
  instagram: [
    { key: 'reach', label: 'Reach', get: (m) => m.reach, agg: 'sum' },
    { key: 'views', label: 'Views', get: (m) => m.views, agg: 'sum' },
    { key: 'likes', label: 'Likes', get: (m) => m.likes, agg: 'sum' },
    { key: 'comments', label: 'Comments', get: (m) => m.comments, agg: 'sum' },
    { key: 'shares', label: 'Shares', get: (m) => m.shares, agg: 'sum' },
    { key: 'saves', label: 'Saves', get: (m) => m.saves, agg: 'sum' },
    { key: 'follows', label: 'Follows from post', get: (m) => m.followsGained, agg: 'sum' },
    { key: 'watch', label: 'Reels avg watch time', get: (m) => m.avgViewDurationSec, agg: 'avg', format: formatDuration },
  ],
  youtube: [
    { key: 'views', label: 'Views', get: (m) => m.views, agg: 'sum' },
    { key: 'watchTime', label: 'Watch time (min)', get: (m) => m.watchTimeMin, agg: 'sum' },
    { key: 'avd', label: 'Avg view duration', get: (m) => m.avgViewDurationSec, agg: 'avg', format: formatDuration },
    { key: 'ctr', label: 'CTR', get: (m) => m.ctr, agg: 'avg', format: (n) => formatPercent(n) },
    { key: 'impressions', label: 'Impressions', get: (m) => m.impressions, agg: 'sum' },
    { key: 'subs', label: 'Subscribers gained', get: (m) => m.followsGained, agg: 'sum' },
  ],
  linkedin: [
    { key: 'impressions', label: 'Impressions', get: (m) => m.impressions, agg: 'sum' },
    { key: 'reach', label: 'Members reached', get: (m) => m.reach, agg: 'sum' },
    { key: 'reactions', label: 'Reactions', get: (m) => m.likes, agg: 'sum' },
    { key: 'comments', label: 'Comments', get: (m) => m.comments, agg: 'sum' },
    { key: 'reposts', label: 'Reposts', get: (m) => m.reposts, agg: 'sum' },
    { key: 'profile', label: 'Profile views from post', get: (m) => m.profileVisits, agg: 'sum' },
  ],
  x: [
    { key: 'impressions', label: 'Impressions', get: (m) => m.impressions, agg: 'sum' },
    { key: 'engagements', label: 'Engagements', get: eng, agg: 'sum' },
    { key: 'likes', label: 'Likes', get: (m) => m.likes, agg: 'sum' },
    { key: 'reposts', label: 'Reposts', get: (m) => m.reposts, agg: 'sum' },
    { key: 'replies', label: 'Replies', get: (m) => m.comments, agg: 'sum' },
    { key: 'bookmarks', label: 'Bookmarks', get: (m) => m.bookmarks, agg: 'sum' },
    { key: 'profile', label: 'Profile visits', get: (m) => m.profileVisits, agg: 'sum' },
    { key: 'follows', label: 'Follows', get: (m) => m.followsGained, agg: 'sum' },
  ],
};

export function aggregate(def: MetricDef, metrics: PostMetrics[]): string {
  const vals = metrics.map(def.get).filter((v): v is number => v !== undefined);
  if (!vals.length) return '–';
  const total = vals.reduce((a, b) => a + b, 0);
  const n = def.agg === 'sum' ? total : total / vals.length;
  return def.format ? def.format(n) : formatCompact(n);
}

export function display(def: MetricDef, m?: PostMetrics): string {
  const v = m ? def.get(m) : undefined;
  if (v === undefined) return '–';
  return def.format ? def.format(v) : formatCompact(v);
}
