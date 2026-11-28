import type { AccountSnapshot, DateRange, Platform } from '@/types';

const DAY = 86_400_000;
const PRESET_DAYS = { '7d': 7, '28d': 28, '90d': 90 } as const;

/** [from, to] in epoch ms for a date range. */
export function rangeBounds(range: DateRange, now = Date.now()): [number, number] {
  if (range.preset === 'custom' && range.from && range.to) {
    return [new Date(range.from).getTime(), new Date(range.to).getTime() + DAY - 1];
  }
  const days = range.preset === 'custom' ? 28 : PRESET_DAYS[range.preset];
  return [now - days * DAY, now];
}

export function inRange(dateIso: string | undefined, range: DateRange, now = Date.now()): boolean {
  if (!dateIso) return false;
  const t = new Date(dateIso).getTime();
  const [from, to] = rangeBounds(range, now);
  return t >= from && t <= to;
}

export function latestByPlatform(snaps: AccountSnapshot[]): Partial<Record<Platform, AccountSnapshot>> {
  const out: Partial<Record<Platform, AccountSnapshot>> = {};
  for (const s of snaps) {
    const cur = out[s.platform];
    if (!cur || s.date > cur.date) out[s.platform] = s;
  }
  return out;
}

/** Follower change over the last `days` days for one platform. */
export function followerDelta(snaps: AccountSnapshot[], platform: Platform, days: number): number {
  const series = snaps.filter((s) => s.platform === platform).sort((a, b) => a.date.localeCompare(b.date));
  if (series.length < 2) return 0;
  const last = series[series.length - 1];
  const prev = series[Math.max(0, series.length - 1 - days)];
  return last.followers - prev.followers;
}

/** Pivot snapshots into chart rows: { date, instagram, youtube, ... }. */
export function pivotByDate(
  snaps: AccountSnapshot[],
  field: 'followers' | 'views' | 'engagements',
): Record<string, number | string>[] {
  const rows = new Map<string, Record<string, number | string>>();
  for (const s of snaps) {
    const key = s.date.slice(0, 10);
    const row = rows.get(key) ?? { date: key };
    row[s.platform] = s[field];
    rows.set(key, row);
  }
  return [...rows.values()].sort((a, b) => String(a.date).localeCompare(String(b.date)));
}

/** Sum of views / engagements and engagement rate per day across platforms. */
export function dailyTotals(snaps: AccountSnapshot[]) {
  const rows = new Map<string, { date: string; views: number; engagements: number; rate: number }>();
  for (const s of snaps) {
    const key = s.date.slice(0, 10);
    const row = rows.get(key) ?? { date: key, views: 0, engagements: 0, rate: 0 };
    row.views += s.views;
    row.engagements += s.engagements;
    rows.set(key, row);
  }
  return [...rows.values()]
    .map((r) => ({ ...r, rate: r.views ? Number(((r.engagements / r.views) * 100).toFixed(2)) : 0 }))
    .sort((a, b) => a.date.localeCompare(b.date));
}
