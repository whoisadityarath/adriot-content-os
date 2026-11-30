'use client';

import Link from 'next/link';
import { Lightbulb } from 'lucide-react';
import { useMemo } from 'react';
import { useAnalytics, useFormats, usePillars } from '@/hooks/use-data';
import { useQueryParams } from '@/hooks/use-query-params';
import { dailyTotals, pivotByDate } from '@/lib/analytics';
import { isPlatform, PLATFORM_IDS, PLATFORMS } from '@/lib/constants';
import { formatCompact, formatDate } from '@/lib/utils/format';
import { Card, CardContent, CardHeader, CardTitle, PageHeader, Select, tableClass } from '@/components/ui/primitives';
import { PlatformBadge } from '@/components/common/badges';
import { DataState, EmptyState, GridSkeleton } from '@/components/common/states';
import { BarBreakdown, GrowthChart, TotalsChart } from '@/components/charts/lazy';
import { Heatmap } from '@/components/charts/heatmap';
import { RangeControls, useRangeParam } from './range-controls';

export function AnalyticsOverview() {
  const range = useRangeParam();
  const { get, set } = useQueryParams();
  const p = get('platform');
  const platform = isPlatform(p) ? p : undefined;
  const q = useAnalytics(range, platform);
  const pillars = usePillars();
  const formats = useFormats();

  const derived = useMemo(() => {
    if (!q.data) return undefined;
    const { posts } = q.data;
    const sumBy = (key: (p: (typeof posts)[number]) => string | undefined, name: (k: string) => string) => {
      const m = new Map<string, number>();
      posts.forEach((post) => {
        const k = key(post);
        if (k) m.set(k, (m.get(k) ?? 0) + (post.version.metrics?.views ?? 0));
      });
      return [...m.entries()].map(([k, value]) => ({ name: name(k), value })).sort((a, b) => b.value - a.value);
    };
    return {
      growth: pivotByDate(q.data.snapshots, 'followers'),
      totals: dailyTotals(q.data.snapshots),
      byPillar: sumBy((x) => x.pillarId, (k) => pillars.data?.find((pl) => pl.id === k)?.name ?? k),
      byFormat: sumBy((x) => x.formatId, (k) => formats.data?.find((f) => f.id === k)?.name ?? k),
    };
  }, [q.data, pillars.data, formats.data]);

  return (
    <div>
      <PageHeader
        title="Analytics"
        description="Cross-platform performance."
        actions={
          <>
            <RangeControls />
            <Select aria-label="Platform" className="w-40" value={platform ?? ''} onChange={(e) => set({ platform: e.target.value })}>
              <option value="">All platforms</option>
              {PLATFORMS.map((pl) => <option key={pl.id} value={pl.id}>{pl.label}</option>)}
            </Select>
          </>
        }
      />
      <nav aria-label="Platform pages" className="mb-4 flex flex-wrap gap-2 text-sm">
        {PLATFORMS.map((pl) => (
          <Link key={pl.id} href={`/analytics/${pl.id}`} className="rounded-md border px-3 py-1 hover:bg-muted">{pl.label} →</Link>
        ))}
      </nav>
      <DataState query={q} skeleton={<GridSkeleton count={6} className="lg:grid-cols-2" />}>
        {(data) =>
          !derived || data.snapshots.length === 0 ? (
            <EmptyState title="No data in this range" description="Pick a wider range." />
          ) : (
            <div className="grid gap-4 lg:grid-cols-2">
              <Card>
                <CardHeader><CardTitle>Follower growth</CardTitle></CardHeader>
                <CardContent><GrowthChart data={derived.growth} platforms={platform ? [platform] : PLATFORM_IDS} /></CardContent>
              </Card>
              <Card>
                <CardHeader><CardTitle>Views, engagement and rate</CardTitle></CardHeader>
                <CardContent><TotalsChart data={derived.totals} /></CardContent>
              </Card>
              <Card className="lg:col-span-2">
                <CardHeader><CardTitle>Top 10 posts</CardTitle></CardHeader>
                <CardContent className="overflow-x-auto p-0 pt-2">
                  {data.posts.length === 0 ? (
                    <p className="p-4 text-sm text-muted-foreground">No posts published in this range.</p>
                  ) : (
                    <table className={tableClass.table}>
                      <thead>
                        <tr>
                          {['Post', 'Platform', 'Published', 'Views', 'Likes', 'Comments', 'Shares'].map((h) => <th key={h} className={tableClass.th}>{h}</th>)}
                        </tr>
                      </thead>
                      <tbody>
                        {data.posts.slice(0, 10).map((row) => (
                          <tr key={row.version.id}>
                            <td className={tableClass.td}><Link href={`/content/${row.contentId}`} className="hover:underline">{row.title}</Link></td>
                            <td className={tableClass.td}><PlatformBadge platform={row.version.platform} /></td>
                            <td className={`${tableClass.td} whitespace-nowrap text-xs`}>{formatDate(row.version.publishedAt, 'short')}</td>
                            <td className={tableClass.td}>{formatCompact(row.version.metrics?.views)}</td>
                            <td className={tableClass.td}>{formatCompact(row.version.metrics?.likes)}</td>
                            <td className={tableClass.td}>{formatCompact(row.version.metrics?.comments)}</td>
                            <td className={tableClass.td}>{formatCompact(row.version.metrics?.shares ?? row.version.metrics?.reposts)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </CardContent>
              </Card>
              <Card>
                <CardHeader><CardTitle>Views by pillar</CardTitle></CardHeader>
                <CardContent>{derived.byPillar.length ? <BarBreakdown data={derived.byPillar} label="Views" /> : <p className="text-sm text-muted-foreground">No posts.</p>}</CardContent>
              </Card>
              <Card>
                <CardHeader><CardTitle>Views by format</CardTitle></CardHeader>
                <CardContent>{derived.byFormat.length ? <BarBreakdown data={derived.byFormat} label="Views" /> : <p className="text-sm text-muted-foreground">No posts.</p>}</CardContent>
              </Card>
              <Card>
                <CardHeader><CardTitle>Insights from the Analytics agent</CardTitle></CardHeader>
                <CardContent>
                  <ul className="space-y-3">
                    {data.insights.slice(0, 6).map((i) => (
                      <li key={i.id} className="flex gap-2 text-sm">
                        <Lightbulb className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
                        <div>
                          <p>{i.text}</p>
                          <p className="text-xs text-muted-foreground">{i.platform && <PlatformBadge platform={i.platform} />} {i.evidence}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
              <Card>
                <CardHeader><CardTitle>Best posting times (weekday × hour)</CardTitle></CardHeader>
                <CardContent><Heatmap data={data.heatmap} /></CardContent>
              </Card>
            </div>
          )
        }
      </DataState>
    </div>
  );
}
