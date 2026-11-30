'use client';

import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { Platform } from '@/types';
import type { PostRow } from '@/lib/data';
import { useAnalytics } from '@/hooks/use-data';
import { useQueryParams } from '@/hooks/use-query-params';
import { followerDelta, pivotByDate } from '@/lib/analytics';
import { platformMeta } from '@/lib/constants';
import { formatCompact, formatDate, formatDelta } from '@/lib/utils/format';
import { Card, CardContent, CardHeader, CardTitle, PageHeader, Select, tableClass } from '@/components/ui/primitives';
import { Dialog, SheetContent } from '@/components/ui/overlays';
import { DataState, EmptyState, GridSkeleton } from '@/components/common/states';
import { GrowthChart, RetentionChart } from '@/components/charts/lazy';
import { KpiCard } from '@/components/charts/kpi-card';
import { SortTh } from '@/components/ideas/idea-list';
import { PlatformPreview } from '@/components/content/platform-preview';
import { aggregate, display, PLATFORM_METRICS } from './platform-metrics';
import { RangeControls, useRangeParam } from './range-controls';

export function PlatformAnalytics({ platform }: { platform: Platform }) {
  const meta = platformMeta(platform);
  const defs = PLATFORM_METRICS[platform];
  const range = useRangeParam();
  const { get, set } = useQueryParams();
  const q = useAnalytics(range, platform);
  const [openId, setOpenId] = useState<string>();
  const [videoId, setVideoId] = useState<string>();
  const sort = get('sort') ?? defs[0].key;
  const dir = get('dir') === 'asc' ? 'asc' : 'desc';

  const rows = useMemo(() => {
    const def = defs.find((d) => d.key === sort);
    const val = (r: PostRow) => (sort === 'published' ? new Date(r.version.publishedAt!).getTime() : def && r.version.metrics ? (def.get(r.version.metrics) ?? 0) : 0);
    return [...(q.data?.posts ?? [])].sort((a, b) => (dir === 'asc' ? val(a) - val(b) : val(b) - val(a)));
  }, [q.data, defs, sort, dir]);

  const open = rows.find((r) => r.version.id === openId);
  const withRetention = rows.filter((r) => r.version.metrics?.retention);
  const video = withRetention.find((r) => r.version.id === videoId) ?? withRetention[0];
  const onSort = (k: string) => set({ sort: k, dir: sort === k && dir === 'desc' ? 'asc' : 'desc' });

  return (
    <div>
      <Link href="/analytics" className="mb-3 inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-3" /> Analytics
      </Link>
      <PageHeader title={`${meta.label} analytics`} actions={<RangeControls />} />
      <DataState query={q} skeleton={<GridSkeleton count={6} className="lg:grid-cols-4" />}>
        {(data) => {
          const metrics = rows.map((r) => r.version.metrics).filter((m) => !!m);
          const last = data.snapshots.at(-1);
          return (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                <KpiCard label="Followers" value={formatCompact(last?.followers)} delta={followerDelta(data.snapshots, platform, 7)} deltaLabel={`${formatDelta(followerDelta(data.snapshots, platform, 7))} 7d`} />
                {defs.map((d) => <KpiCard key={d.key} label={d.label} value={aggregate(d, metrics)} />)}
              </div>
              <div className="grid gap-4 lg:grid-cols-2">
                <Card>
                  <CardHeader><CardTitle>Followers</CardTitle></CardHeader>
                  <CardContent><GrowthChart data={pivotByDate(data.snapshots, 'followers')} platforms={[platform]} height={220} /></CardContent>
                </Card>
                {platform === 'youtube' ? (
                  <Card>
                    <CardHeader>
                      <CardTitle>Audience retention</CardTitle>
                      {withRetention.length > 0 && (
                        <Select aria-label="Video" className="max-w-56" value={video?.version.id} onChange={(e) => setVideoId(e.target.value)}>
                          {withRetention.map((r) => <option key={r.version.id} value={r.version.id}>{r.title}</option>)}
                        </Select>
                      )}
                    </CardHeader>
                    <CardContent>{video ? <RetentionChart data={video.version.metrics!.retention!} /> : <p className="text-sm text-muted-foreground">No videos in this range.</p>}</CardContent>
                  </Card>
                ) : (
                  <Card>
                    <CardHeader><CardTitle>Insights</CardTitle></CardHeader>
                    <CardContent>
                      <ul className="list-disc space-y-2 pl-5 text-sm">{data.insights.slice(0, 5).map((i) => <li key={i.id}>{i.text}</li>)}</ul>
                    </CardContent>
                  </Card>
                )}
              </div>
              <Card className="overflow-x-auto">
                <CardHeader><CardTitle>Posts</CardTitle></CardHeader>
                {rows.length === 0 ? (
                  <div className="p-4"><EmptyState title="No posts in this range" /></div>
                ) : (
                  <table className={`${tableClass.table} mt-2`}>
                    <thead>
                      <tr>
                        <th className={tableClass.th}>Post</th>
                        <SortTh k="published" sort={sort} dir={dir} onSort={onSort}>Published</SortTh>
                        {defs.slice(0, 6).map((d) => <SortTh key={d.key} k={d.key} sort={sort} dir={dir} onSort={onSort}>{d.label}</SortTh>)}
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((r) => (
                        <tr key={r.version.id} className="hover:bg-muted/40">
                          <td className={tableClass.td}>
                            <button type="button" className="text-left hover:underline" onClick={() => setOpenId(r.version.id)}>{r.title}</button>
                          </td>
                          <td className={`${tableClass.td} whitespace-nowrap text-xs`}>{formatDate(r.version.publishedAt, 'short')}</td>
                          {defs.slice(0, 6).map((d) => <td key={d.key} className={tableClass.td}>{display(d, r.version.metrics)}</td>)}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </Card>
            </div>
          );
        }}
      </DataState>
      <Dialog open={!!open} onOpenChange={(o) => !o && setOpenId(undefined)}>
        <SheetContent title={open?.title ?? 'Post'} description={open ? `Published ${formatDate(open.version.publishedAt, 'datetime')}` : undefined}>
          {open && (
            <div className="space-y-4">
              <PlatformPreview version={open.version} title={open.title} thumbUrl={open.thumbUrl} />
              <dl className="grid grid-cols-2 gap-3 text-sm">
                {defs.map((d) => (
                  <div key={d.key}>
                    <dt className="text-xs text-muted-foreground">{d.label}</dt>
                    <dd className="font-medium">{display(d, open.version.metrics)}</dd>
                  </div>
                ))}
              </dl>
              <Link href={`/content/${open.contentId}`} className="text-sm underline decoration-accent decoration-2 underline-offset-4 hover:text-accent">Open content piece →</Link>
            </div>
          )}
        </SheetContent>
      </Dialog>
    </div>
  );
}
