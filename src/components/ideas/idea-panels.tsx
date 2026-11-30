'use client';

import { ExternalLink } from 'lucide-react';
import type { Signal } from '@/types';
import { repos } from '@/lib/data';
import { useRepoQuery } from '@/hooks/use-repo-query';
import { formatCompact, formatDate } from '@/lib/utils/format';
import { Dialog, SheetContent } from '@/components/ui/overlays';
import { PlatformBadge, PlatformBadges } from '@/components/common/badges';
import { DataState, EmptyState, ListSkeleton } from '@/components/common/states';

export function SignalsSheet({ open, onOpenChange, signals, ideaTitle }: { open: boolean; onOpenChange: (o: boolean) => void; signals: Signal[]; ideaTitle?: string }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <SheetContent title="Signals" description={ideaTitle ? `Trend signals behind “${ideaTitle}”` : 'Trend signals found by Trend Scout'}>
        {signals.length === 0 ? (
          <EmptyState title="No signals" description="This idea did not come from a trend signal." />
        ) : (
          <ul className="space-y-3">
            {signals.map((s) => (
              <li key={s.id} className="rounded-md border p-3">
                <div className="flex items-center justify-between gap-2">
                  <PlatformBadge platform={s.platform} full />
                  <span className="text-xs text-muted-foreground">{formatDate(s.detectedAt, 'short')}</span>
                </div>
                <p className="mt-2 text-sm">{s.summary}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {s.metric.label}: <span className="font-medium text-foreground">{formatCompact(s.metric.value)}</span>
                </p>
                <a href={s.sourceUrl} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1 text-xs underline decoration-accent decoration-2 underline-offset-4 hover:text-accent">
                  Source post <ExternalLink className="size-3" />
                </a>
              </li>
            ))}
          </ul>
        )}
      </SheetContent>
    </Dialog>
  );
}

function ExpandBody({ ideaId }: { ideaId: string }) {
  const q = useRepoQuery(() => repos.ideas.expand(ideaId), [ideaId]);
  return (
    <DataState query={q} skeleton={<ListSkeleton rows={5} />}>
      {(brief) => (
        <div className="space-y-4 text-sm">
          <p className="rounded-md bg-muted p-3 text-xs text-muted-foreground">Mock output from the Strategist agent.</p>
          <section>
            <h3 className="mb-1 font-medium">Angle</h3>
            <p className="text-muted-foreground">{brief.angle}</p>
          </section>
          <section>
            <h3 className="mb-1 font-medium">Outline ({brief.suggestedFormat})</h3>
            <ol className="list-decimal space-y-1 pl-5 text-muted-foreground">
              {brief.outline.map((o) => <li key={o}>{o}</li>)}
            </ol>
          </section>
          <section>
            <h3 className="mb-1 font-medium">Hook options</h3>
            <ul className="list-disc space-y-1 pl-5 text-muted-foreground">
              {brief.hooks.map((h) => <li key={h}>{h}</li>)}
            </ul>
          </section>
          <section>
            <h3 className="mb-1 font-medium">Platforms</h3>
            <PlatformBadges platforms={brief.platforms} />
          </section>
        </div>
      )}
    </DataState>
  );
}

export function ExpandSheet({ ideaId, onClose }: { ideaId?: string; onClose: () => void }) {
  return (
    <Dialog open={!!ideaId} onOpenChange={(o) => !o && onClose()}>
      <SheetContent title="Expanded brief" description="The Strategist’s take on this idea">
        {ideaId && <ExpandBody ideaId={ideaId} />}
      </SheetContent>
    </Dialog>
  );
}
