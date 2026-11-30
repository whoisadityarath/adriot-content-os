'use client';

import Link from 'next/link';
import { AlertTriangle, CheckCircle2, Clapperboard } from 'lucide-react';
import { useState } from 'react';
import type { AccountSnapshot, AgentRun, ContentPiece, Insight, Settings } from '@/types';
import type { PostRow } from '@/lib/data';
import { useFeed } from '@/hooks/use-data';
import { followerDelta, latestByPlatform } from '@/lib/analytics';
import { agentName } from '@/lib/agents/registry';
import { PLATFORMS, STAGES } from '@/lib/constants';
import { formatCompact, formatDate, formatDelta, formatRelative } from '@/lib/utils/format';
import { cn } from '@/lib/utils/cn';
import { Badge, Card, CardContent, CardHeader, CardTitle, Skeleton } from '@/components/ui/primitives';
import { OwnerAvatar, PlatformBadge } from '@/components/common/badges';
import { ListSkeleton } from '@/components/common/states';
import { Thumb } from '@/components/content/content-card';

const STATE_LABEL = { connected: 'Connected', expired: 'Expired', not_connected: 'Not connected' } as const;

export function PlatformCards({ snaps, content, settings }: { snaps?: AccountSnapshot[]; content?: ContentPiece[]; settings?: Settings }) {
  if (!snaps || !content || !settings) return <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-36" />)}</div>;
  const latest = latestByPlatform(snaps);
  return (
    <section aria-label="Platforms" className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {PLATFORMS.map((p) => {
        const state = settings.accounts.find((a) => a.platform === p.id)?.state ?? 'not_connected';
        const delta = followerDelta(snaps, p.id, 7);
        const last = content
          .flatMap((c) => c.versions.filter((v) => v.platform === p.id && v.publishedAt).map((v) => ({ c, v })))
          .sort((a, b) => b.v.publishedAt!.localeCompare(a.v.publishedAt!))[0];
        return (
          <Link key={p.id} href={`/analytics/${p.id}`} className="block">
            <Card className="h-full p-4 transition-colors hover:bg-muted/40">
              <div className="flex items-center justify-between">
                <PlatformBadge platform={p.id} full />
                <Badge tone={state === 'connected' ? 'success' : state === 'expired' ? 'warning' : 'neutral'}>{STATE_LABEL[state]}</Badge>
              </div>
              <p className="mt-3 text-xl font-semibold tabular-nums">{formatCompact(latest[p.id]?.followers)}</p>
              <p className={cn('text-xs', delta >= 0 ? 'text-success' : 'text-danger')}>{formatDelta(delta)} in 7 days</p>
              {last && (
                <p className="mt-2 truncate text-xs text-muted-foreground">
                  Last: {last.c.title} · {formatCompact(last.v.metrics?.views)} views
                </p>
              )}
            </Card>
          </Link>
        );
      })}
    </section>
  );
}

export function PipelineSnapshot({ content }: { content?: ContentPiece[] }) {
  return (
    <Card>
      <CardHeader><CardTitle>Pipeline</CardTitle><Link href="/pipeline" className="text-xs underline decoration-accent decoration-2 underline-offset-4 hover:text-accent">Open board</Link></CardHeader>
      <CardContent>
        {!content ? (
          <Skeleton className="h-16" />
        ) : (
          <ul className="grid grid-cols-3 gap-2 sm:grid-cols-5 xl:grid-cols-9">
            {STAGES.map((s) => (
              <li key={s.id}>
                <Link href={`/pipeline?stage=${s.id}`} className="block rounded-md border p-2 text-center hover:bg-muted">
                  <span className="block text-lg font-semibold tabular-nums">{content.filter((c) => c.stage === s.id).length}</span>
                  <span className="block truncate text-[11px] text-muted-foreground">{s.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

export function NeedsYou({ content, runs }: { content?: ContentPiece[]; runs?: AgentRun[] }) {
  if (!content || !runs) return <Card className="p-4"><ListSkeleton rows={3} /></Card>;
  const approvals = content.filter((c) => c.stage === 'awaiting_approval' && !c.approvedAt);
  const toFilm = content.filter((c) => c.stage === 'ready_to_film');
  const failed = runs.filter((r) => r.status === 'failed').slice(0, 3);
  const empty = !approvals.length && !toFilm.length && !failed.length;
  return (
    <Card>
      <CardHeader><CardTitle>Needs you</CardTitle></CardHeader>
      <CardContent>
        {empty && <p className="text-sm text-muted-foreground">Nothing needs you right now.</p>}
        <ul className="divide-y">
          {approvals.map((c) => (
            <li key={c.id} className="flex items-center gap-2 py-2 text-sm">
              <CheckCircle2 className="size-4 text-warning" aria-hidden />
              <Link href="/approvals" className="flex-1 hover:underline">Approve: {c.title}</Link>
              {c.qa && <Badge>QA {c.qa.score}</Badge>}
            </li>
          ))}
          {toFilm.map((c) => (
            <li key={c.id} className="flex items-center gap-2 py-2 text-sm">
              <Clapperboard className="size-4 text-accent" aria-hidden />
              <Link href={`/content/${c.id}`} className="flex-1 hover:underline">Ready to film: {c.title}</Link>
              {c.dueDate && <span className="text-xs text-muted-foreground">Due {formatDate(c.dueDate, 'short')}</span>}
            </li>
          ))}
          {failed.map((r) => (
            <li key={r.id} className="flex items-center gap-2 py-2 text-sm">
              <AlertTriangle className="size-4 text-danger" aria-hidden />
              <Link href={`/agents/${r.agentId}`} className="flex-1 hover:underline">{agentName(r.agentId)} run failed</Link>
              <span className="text-xs text-muted-foreground">{formatRelative(r.startedAt)}</span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}

export function TopPerformer({ posts, insights }: { posts?: PostRow[]; insights?: Insight[] }) {
  const top = posts?.[0];
  return (
    <Card>
      <CardHeader><CardTitle>Top performer this week</CardTitle></CardHeader>
      <CardContent>
        {!posts ? (
          <Skeleton className="h-40" />
        ) : !top ? (
          <p className="text-sm text-muted-foreground">No posts went live in the last 7 days.</p>
        ) : (
          <div className="space-y-2">
            <Thumb src={top.thumbUrl} alt="" className="aspect-video w-full" />
            <Link href={`/content/${top.contentId}`} className="block text-sm font-medium hover:underline">{top.title}</Link>
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <PlatformBadge platform={top.version.platform} />
              {formatCompact(top.version.metrics?.views)} views · {formatCompact(top.version.metrics?.likes)} likes · {formatCompact(top.version.metrics?.saves ?? top.version.metrics?.bookmarks)} saves
            </div>
            <p className="rounded-md bg-muted p-2 text-xs">
              <span className="font-medium">Why it worked (Analytics agent): </span>
              {insights?.find((i) => i.platform === top.version.platform)?.text ?? 'Strong hook and a clear payoff in the first seconds.'}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function ActivityFeed() {
  const feed = useFeed(12);
  return (
    <Card>
      <CardHeader><CardTitle>Agent activity</CardTitle></CardHeader>
      <CardContent>
        {!feed.data ? (
          <ListSkeleton rows={5} />
        ) : (
          <ol className="space-y-3" aria-live="polite">
            {feed.data.map((e) => (
              <li key={e.id} className="flex gap-2 text-sm">
                <OwnerAvatar owner={e.actor} />
                <div className="min-w-0">
                  {e.contentId ? <Link href={`/content/${e.contentId}`} className="hover:underline">{e.text}</Link> : <p>{e.text}</p>}
                  <p className="text-xs text-muted-foreground">{formatRelative(e.createdAt)}</p>
                </div>
              </li>
            ))}
          </ol>
        )}
      </CardContent>
    </Card>
  );
}

export function Upcoming({ content }: { content?: ContentPiece[] }) {
  const [now] = useState(() => Date.now());
  const week = now + 7 * 86_400_000;
  const items = (content ?? [])
    .flatMap((c) => c.versions.filter((v) => v.scheduledAt && !v.publishedAt).map((v) => ({ c, v })))
    .filter(({ v }) => {
      const t = new Date(v.scheduledAt!).getTime();
      return t >= now && t <= week;
    })
    .sort((a, b) => a.v.scheduledAt!.localeCompare(b.v.scheduledAt!));
  return (
    <Card>
      <CardHeader><CardTitle>Upcoming (next 7 days)</CardTitle><Link href="/calendar" className="text-xs underline decoration-accent decoration-2 underline-offset-4 hover:text-accent">Calendar</Link></CardHeader>
      <CardContent>
        {!content ? (
          <ListSkeleton rows={3} />
        ) : items.length === 0 ? (
          <p className="text-sm text-muted-foreground">Nothing scheduled this week.</p>
        ) : (
          <ul className="divide-y">
            {items.map(({ c, v }) => (
              <li key={v.id} className="flex items-center gap-3 py-2 text-sm">
                <span className="w-28 shrink-0 text-xs text-muted-foreground">{formatDate(v.scheduledAt, 'datetime')}</span>
                <PlatformBadge platform={v.platform} />
                <Link href={`/content/${c.id}`} className="truncate hover:underline">{c.title}</Link>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
