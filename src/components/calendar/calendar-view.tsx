'use client';

import { DndContext, KeyboardSensor, PointerSensor, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core';
import { addDays, addMonths, addWeeks, endOfMonth, endOfWeek, format, isSameDay, isSameMonth, parseISO, startOfMonth, startOfWeek } from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useMemo } from 'react';
import { toast } from 'sonner';
import { repos } from '@/lib/data';
import { useBestTimes, useContentList } from '@/hooks/use-data';
import { useQueryParams } from '@/hooks/use-query-params';
import { formatDate } from '@/lib/utils/format';
import { Button } from '@/components/ui/button';
import { Card, PageHeader } from '@/components/ui/primitives';
import { DataState, EmptyState, GridSkeleton } from '@/components/common/states';
import { BestTimes, DayCell, PostChip, UnscheduledTray, type CalendarPost } from './calendar-parts';

type View = 'month' | 'week' | 'list';
const WEEK = { weekStartsOn: 1 as const };

export function CalendarView() {
  const content = useContentList();
  const best = useBestTimes();
  const { get, set } = useQueryParams();
  const view = (['month', 'week', 'list'].includes(get('view') ?? '') ? get('view') : 'month') as View;
  const anchor = get('date') ? parseISO(get('date')!) : new Date();
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }), useSensor(KeyboardSensor));

  const posts = useMemo<CalendarPost[]>(
    () =>
      (content.data ?? [])
        .filter((c) => c.stage !== 'archived')
        .flatMap((piece) => piece.versions.filter((v) => v.scheduledAt).map((version) => ({ piece, version })))
        .sort((a, b) => a.version.scheduledAt!.localeCompare(b.version.scheduledAt!)),
    [content.data],
  );
  const tray = (content.data ?? []).filter((c) => c.approvedAt && c.stage === 'awaiting_approval' && !c.versions.some((v) => v.scheduledAt));

  const days =
    view === 'week'
      ? Array.from({ length: 7 }, (_, i) => addDays(startOfWeek(anchor, WEEK), i))
      : (() => {
          const start = startOfWeek(startOfMonth(anchor), WEEK);
          const end = endOfWeek(endOfMonth(anchor), WEEK);
          const out: Date[] = [];
          for (let d = start; d <= end; d = addDays(d, 1)) out.push(d);
          return out;
        })();

  const move = (dir: 1 | -1) => {
    const next = view === 'week' ? addWeeks(anchor, dir) : addMonths(anchor, dir);
    set({ date: format(next, 'yyyy-MM-dd') });
  };

  const onDragEnd = async (e: DragEndEvent) => {
    const dayKey = e.over?.data.current?.day as string | undefined;
    if (!dayKey) return;
    const id = String(e.active.id);
    const target = parseISO(dayKey);
    try {
      if (id.startsWith('v:')) {
        const [, contentId, versionId] = id.split(':');
        const post = posts.find((p) => p.version.id === versionId);
        const old = new Date(post!.version.scheduledAt!);
        target.setHours(old.getHours(), old.getMinutes());
        if (isSameDay(old, target)) return;
        await repos.content.rescheduleVersion(contentId, versionId, target.toISOString());
        toast.success(`Moved to ${formatDate(target, 'datetime')}`);
      } else if (id.startsWith('t:')) {
        const piece = tray.find((p) => p.id === id.slice(2));
        const platform = piece?.versions[0]?.platform;
        const weekday = (target.getDay() + 6) % 7;
        target.setHours((platform && best.data?.[platform][weekday]) || 18, 0);
        await repos.content.schedule(id.slice(2), target.toISOString());
        toast.success(`Scheduled for ${formatDate(target, 'datetime')}`);
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not reschedule');
    }
  };

  const label = view === 'week' ? `Week of ${format(days[0], 'd MMM yyyy')}` : format(anchor, 'MMMM yyyy');

  return (
    <div>
      <PageHeader title="Calendar" description="Drag posts to reschedule. Scheduling is always a manual step." />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="flex rounded-md border p-0.5" role="group" aria-label="View">
          {(['month', 'week', 'list'] as const).map((v) => (
            <Button key={v} size="sm" variant={view === v ? 'secondary' : 'ghost'} aria-pressed={view === v} onClick={() => set({ view: v === 'month' ? undefined : v })} className="capitalize">
              {v}
            </Button>
          ))}
        </div>
        {view !== 'list' && (
          <>
            <Button variant="outline" size="icon" aria-label="Previous" onClick={() => move(-1)}><ChevronLeft /></Button>
            <Button variant="outline" size="sm" onClick={() => set({ date: undefined })}>Today</Button>
            <Button variant="outline" size="icon" aria-label="Next" onClick={() => move(1)}><ChevronRight /></Button>
            <p className="ml-2 text-sm font-medium" aria-live="polite">{label}</p>
          </>
        )}
      </div>

      <DataState query={content} skeleton={<GridSkeleton count={6} />}>
        {() => (
          <DndContext sensors={sensors} onDragEnd={onDragEnd}>
            <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_260px]">
              {view === 'list' ? (
                <Card className="p-2">
                  {posts.filter((p) => new Date(p.version.scheduledAt!) >= addDays(new Date(), -1)).length === 0 ? (
                    <EmptyState title="Nothing scheduled" />
                  ) : (
                    <ul className="divide-y">
                      {posts
                        .filter((p) => new Date(p.version.scheduledAt!) >= addDays(new Date(), -1))
                        .map((p) => (
                          <li key={p.version.id} className="flex items-center gap-3 p-2">
                            <span className="w-28 shrink-0 text-xs text-muted-foreground">{formatDate(p.version.scheduledAt, 'datetime')}</span>
                            <div className="min-w-0 flex-1"><PostChip post={p} /></div>
                          </li>
                        ))}
                    </ul>
                  )}
                </Card>
              ) : (
                <Card className="overflow-x-auto">
                  <div className="grid min-w-[700px] grid-cols-7 border-l border-t">
                    {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
                      <div key={d} className="border-b border-r bg-muted/40 px-2 py-1 text-xs font-medium text-muted-foreground">{d}</div>
                    ))}
                    {days.map((day) => (
                      <DayCell
                        key={day.toISOString()}
                        day={day}
                        tall={view === 'week'}
                        muted={view === 'month' && !isSameMonth(day, anchor)}
                        posts={posts.filter((p) => isSameDay(new Date(p.version.scheduledAt!), day))}
                      />
                    ))}
                  </div>
                </Card>
              )}
              <div className="space-y-6">
                <Card className="p-3"><UnscheduledTray items={tray} /></Card>
                <Card className="p-3"><BestTimes times={best.data} /></Card>
              </div>
            </div>
          </DndContext>
        )}
      </DataState>
    </div>
  );
}
