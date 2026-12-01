'use client';

import { useActiveWorkspace, useAgentRuns, useCurrentUser, useContentList, useIdeas, useInsights, usePosts, useSettings, useSnapshots } from '@/hooks/use-data';
import { followerDelta, latestByPlatform } from '@/lib/analytics';
import { PLATFORM_IDS } from '@/lib/constants';
import { formatCompact, formatDate, formatDelta, formatPercent, hourInZone } from '@/lib/utils/format';
import { KpiCard } from '@/components/charts/kpi-card';
import { Skeleton } from '@/components/ui/primitives';
import { ErrorState } from '@/components/common/states';
import { ActivityFeed, NeedsYou, PipelineSnapshot, PlatformCards, TopPerformer, Upcoming } from './sections';
import { RunningExperiments } from './running-experiments';

function greeting() {
  const h = hourInZone();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
}

export function CommandCenter() {
  const snaps = useSnapshots({ preset: '28d' });
  const posts7 = usePosts({ preset: '7d' });
  const content = useContentList();
  const ideas = useIdeas();
  const settings = useSettings();
  const runs = useAgentRuns();
  const insights = useInsights();
  const user = useCurrentUser();
  const workspace = useActiveWorkspace();

  const error = snaps.error ?? content.error;
  const topIdea = ideas.data?.find((i) => i.status === 'new');

  const kpis = (() => {
    if (!snaps.data) return undefined;
    const s = snaps.data;
    const latest = latestByPlatform(s);
    const followers = PLATFORM_IDS.reduce((sum, p) => sum + (latest[p]?.followers ?? 0), 0);
    const delta = PLATFORM_IDS.reduce((sum, p) => sum + followerDelta(s, p, 7), 0);
    const byDay = new Map<string, { f: number; v: number; e: number }>();
    s.forEach((x) => {
      const k = x.date.slice(0, 10);
      const row = byDay.get(k) ?? { f: 0, v: 0, e: 0 };
      row.f += x.followers;
      row.v += x.views;
      row.e += x.engagements;
      byDay.set(k, row);
    });
    const days = [...byDay.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([, v]) => v);
    const last7 = days.slice(-7);
    const views7 = last7.reduce((a, d) => a + d.v, 0);
    const rate = views7 ? (last7.reduce((a, d) => a + d.e, 0) / views7) * 100 : 0;
    return { followers, delta, views7, rate, sparkF: days.map((d) => d.f), sparkV: days.map((d) => d.v), sparkR: days.map((d) => (d.v ? (d.e / d.v) * 100 : 0)) };
  })();

  const publishedThisWeek = new Set((posts7.data ?? []).map((p) => p.version.id)).size;
  const target = settings.data ? Object.values(settings.data.weeklyTargets).reduce((a, b) => a + b, 0) : undefined;

  if (error) return <ErrorState error={error} onRetry={() => { snaps.reload(); content.reload(); }} />;

  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{greeting()}{user.data ? `, ${user.data.name}` : ''}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{workspace.data?.name ?? ''}{workspace.data ? ' · ' : ''}{formatDate(new Date(), 'long')}</p>
        </div>
        <div className="max-w-xl rounded-lg border bg-card px-4 py-3 text-sm">
          <p className="font-mono text-[11px] uppercase tracking-wide text-muted-foreground">Today’s focus · Strategist</p>
          {topIdea ? <p className="mt-0.5">Film “{topIdea.title}” — highest scoring idea ({topIdea.score.total}). Clear the approval queue before 6pm.</p> : ideas.data ? <p className="mt-0.5">No ideas yet. Fill in the Brand Brain, then add ideas or run Trend Scout.</p> : <Skeleton className="mt-1 h-4 w-72" />}
        </div>
      </section>

      <section aria-label="Key numbers" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {kpis ? (
          <>
            <KpiCard label="Total followers" value={formatCompact(kpis.followers)} delta={kpis.delta} deltaLabel={`${formatDelta(kpis.delta)} 7d`} spark={kpis.sparkF} />
            <KpiCard label="Views (7d)" value={formatCompact(kpis.views7)} spark={kpis.sparkV} />
            <KpiCard label="Avg engagement rate (7d)" value={formatPercent(kpis.rate)} spark={kpis.sparkR} />
            <KpiCard
              label="Published this week"
              value={`${publishedThisWeek}${target ? ` / ${target}` : ''}`}
              footer={target ? (publishedThisWeek >= target ? 'Weekly target hit' : `${target - publishedThisWeek} to go`) : undefined}
            />
          </>
        ) : (
          Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-32" />)
        )}
      </section>

      <PlatformCards snaps={snaps.data} content={content.data} settings={settings.data} />

      <RunningExperiments />

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <PipelineSnapshot content={content.data} />
          <NeedsYou content={content.data} runs={runs.data} />
          <Upcoming content={content.data} />
        </div>
        <div className="space-y-4">
          <TopPerformer posts={posts7.data} insights={insights.data} />
          <ActivityFeed />
        </div>
      </div>
    </div>
  );
}
