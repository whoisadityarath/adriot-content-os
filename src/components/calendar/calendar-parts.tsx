'use client';

import { useDraggable, useDroppable } from '@dnd-kit/core';
import Link from 'next/link';
import { format, isToday } from 'date-fns';
import { toast } from 'sonner';
import type { ContentPiece, Platform, PlatformVersion } from '@/types';
import { repos } from '@/lib/data';
import { platformMeta, PLATFORMS } from '@/lib/constants';
import { formatDate } from '@/lib/utils/format';
import { cn } from '@/lib/utils/cn';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/overlays';
import { PlatformBadge } from '@/components/common/badges';

export interface CalendarPost {
  piece: ContentPiece;
  version: PlatformVersion;
}

const chipClass: Record<Platform, string> = {
  instagram: 'border-platform-ig/40 bg-platform-ig/10',
  youtube: 'border-platform-yt/40 bg-platform-yt/10',
  linkedin: 'border-platform-li/40 bg-platform-li/10',
  x: 'border-platform-x/40 bg-platform-x/10',
};

export function PostChip({ post }: { post: CalendarPost }) {
  const { piece, version } = post;
  const live = !!version.publishedAt;
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: `v:${piece.id}:${version.id}`, disabled: live });
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          ref={setNodeRef}
          {...listeners}
          {...attributes}
          type="button"
          className={cn('flex w-full items-center gap-1 truncate rounded-sm border px-1 py-0.5 text-left text-[11px]', chipClass[version.platform], isDragging && 'opacity-40', !live && 'cursor-grab')}
        >
          <span className="font-semibold">{platformMeta(version.platform).short}</span>
          <span className="text-muted-foreground">{format(new Date(version.scheduledAt!), 'HH:mm')}</span>
          <span className="truncate">{piece.title}</span>
        </button>
      </PopoverTrigger>
      <PopoverContent>
        <div className="flex items-center justify-between">
          <PlatformBadge platform={version.platform} full />
          <span className="text-xs text-muted-foreground">{live ? 'Live' : 'Scheduled'} · {formatDate(version.scheduledAt, 'datetime')}</span>
        </div>
        <p className="mt-2 text-sm font-medium">{piece.title}</p>
        <p className="mt-1 line-clamp-4 whitespace-pre-line text-xs text-muted-foreground">{version.caption}</p>
        <div className="mt-3 flex gap-2">
          <Button asChild size="sm" variant="outline"><Link href={`/content/${piece.id}`}>Edit</Link></Button>
          {!live && (
            <Button size="sm" variant="ghost" onClick={async () => { await repos.content.unscheduleVersion(piece.id, version.id); toast('Unscheduled'); }}>
              Unschedule
            </Button>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}

export function DayCell({ day, posts, muted, tall }: { day: Date; posts: CalendarPost[]; muted?: boolean; tall?: boolean }) {
  const key = format(day, 'yyyy-MM-dd');
  const { setNodeRef, isOver } = useDroppable({ id: `day:${key}`, data: { day: key } });
  return (
    <div ref={setNodeRef} className={cn('flex flex-col gap-1 border-b border-r p-1', tall ? 'min-h-72' : 'min-h-24', muted && 'bg-muted/30', isOver && 'bg-accent/10')}>
      <span className={cn('text-xs', muted && 'text-muted-foreground', isToday(day) && 'w-fit rounded-sm bg-accent px-1 font-semibold text-accent-foreground')}>
        {tall ? format(day, 'EEE d') : format(day, 'd')}
      </span>
      {posts.map((p) => <PostChip key={p.version.id} post={p} />)}
    </div>
  );
}

function TrayItem({ piece }: { piece: ContentPiece }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: `t:${piece.id}` });
  return (
    <li ref={setNodeRef} {...listeners} {...attributes} className={cn('cursor-grab rounded-md border bg-card p-2 text-sm', isDragging && 'opacity-40')}>
      {piece.title}
      <div className="mt-1 flex gap-1">
        {piece.versions.map((v) => <PlatformBadge key={v.id} platform={v.platform} />)}
      </div>
    </li>
  );
}

export function UnscheduledTray({ items }: { items: ContentPiece[] }) {
  return (
    <section aria-label="Unscheduled approved">
      <h2 className="mb-2 text-sm font-semibold">Unscheduled approved</h2>
      {items.length === 0 ? (
        <p className="text-xs text-muted-foreground">Nothing waiting. Approved pieces appear here.</p>
      ) : (
        <ul className="space-y-2">{items.map((p) => <TrayItem key={p.id} piece={p} />)}</ul>
      )}
      <p className="mt-2 text-xs text-muted-foreground">Drag onto a day to schedule. Only you can schedule.</p>
    </section>
  );
}

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function BestTimes({ times }: { times?: Record<Platform, number[]> }) {
  return (
    <section aria-label="Best time to post">
      <h2 className="mb-2 text-sm font-semibold">Best time to post</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-[11px]">
          <thead>
            <tr>
              <th className="text-left font-medium text-muted-foreground"><span className="sr-only">Platform</span></th>
              {WEEKDAYS.map((d) => <th key={d} className="px-0.5 font-medium text-muted-foreground">{d[0]}</th>)}
            </tr>
          </thead>
          <tbody>
            {PLATFORMS.map((p) => (
              <tr key={p.id}>
                <td className="py-0.5 pr-1"><PlatformBadge platform={p.id} /></td>
                {(times?.[p.id] ?? Array(7).fill(null)).map((h: number | null, i: number) => (
                  <td key={i} className="px-0.5 text-center tabular-nums">{h === null ? '·' : h}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-1 text-xs text-muted-foreground">Hour of day (24h), from Analytics.</p>
    </section>
  );
}
