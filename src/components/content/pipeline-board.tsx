'use client';

import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import type { ContentPiece, Pillar, Stage, VideoFormat } from '@/types';
import { repos } from '@/lib/data';
import { STAGES } from '@/lib/constants';
import { cn } from '@/lib/utils/cn';
import { ContentCard } from './content-card';

function DraggableCard({ piece, formats }: { piece: ContentPiece; formats: VideoFormat[] }) {
  const router = useRouter();
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: piece.id });
  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      aria-label={`${piece.title}. Press space to pick up, arrows to move.`}
      onKeyDown={(e) => {
        if (e.key === 'Enter') router.push(`/content/${piece.id}`);
        listeners?.onKeyDown?.(e);
      }}
      className={cn('cursor-grab touch-none rounded-md active:cursor-grabbing', isDragging && 'opacity-40')}
    >
      <ContentCard piece={piece} formats={formats} />
    </div>
  );
}

function Column({ id, stage, label, items, formats }: { id: string; stage: Stage; label: string; items: ContentPiece[]; formats: VideoFormat[] }) {
  const { setNodeRef, isOver } = useDroppable({ id, data: { stage } });
  return (
    <section
      ref={setNodeRef}
      aria-label={label}
      className={cn('flex w-64 shrink-0 flex-col rounded-lg border bg-muted/40 transition-colors', isOver && 'border-accent bg-accent/5')}
    >
      <header className="flex items-center justify-between px-3 py-2">
        <h2 className="text-xs font-semibold">{label}</h2>
        <span className="rounded-sm bg-background px-1.5 text-xs text-muted-foreground">{items.length}</span>
      </header>
      <div className="flex min-h-24 flex-col gap-2 p-2 pt-0">
        {items.map((p) => (
          <DraggableCard key={p.id} piece={p} formats={formats} />
        ))}
      </div>
    </section>
  );
}

export function PipelineBoard({
  items,
  formats,
  pillars,
  swimlanes,
  stageFilter,
}: {
  items: ContentPiece[];
  formats: VideoFormat[];
  pillars: Pillar[];
  swimlanes: boolean;
  stageFilter?: Stage;
}) {
  // Optimistic stage overrides while the repo call is in flight.
  const [overrides, setOverrides] = useState<Record<string, Stage>>({});
  const [activeId, setActiveId] = useState<string>();
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }), useSensor(KeyboardSensor));

  const view = items.map((p) => (overrides[p.id] ? { ...p, stage: overrides[p.id] } : p));
  const columns = stageFilter ? STAGES.filter((s) => s.id === stageFilter) : STAGES;
  const active = view.find((p) => p.id === activeId);

  const onDragEnd = async (e: DragEndEvent) => {
    setActiveId(undefined);
    const stage = e.over?.data.current?.stage as Stage | undefined;
    const id = String(e.active.id);
    const piece = view.find((p) => p.id === id);
    if (!stage || !piece || piece.stage === stage) return;
    setOverrides((o) => ({ ...o, [id]: stage }));
    try {
      await repos.content.moveStage(id, stage);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not move this piece.');
      setOverrides((o) => {
        const next = { ...o };
        delete next[id];
        return next;
      });
    }
  };

  const lanes = swimlanes ? pillars.map((p) => ({ key: p.id, label: p.name })) : [{ key: 'all', label: '' }];

  return (
    <DndContext sensors={sensors} onDragStart={(e) => setActiveId(String(e.active.id))} onDragEnd={onDragEnd} onDragCancel={() => setActiveId(undefined)}>
      <div className="space-y-6">
        {lanes.map((lane) => (
          <div key={lane.key}>
            {lane.label && <h2 className="mb-2 text-sm font-semibold">{lane.label}</h2>}
            <div className="flex gap-3 overflow-x-auto pb-3">
              {columns.map((s) => (
                <Column
                  key={s.id}
                  id={`${lane.key}:${s.id}`}
                  stage={s.id}
                  label={s.label}
                  formats={formats}
                  items={view.filter((p) => p.stage === s.id && (lane.key === 'all' || p.pillarId === lane.key))}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
      <DragOverlay>{active ? <ContentCard piece={active} formats={formats} dragging /> : null}</DragOverlay>
    </DndContext>
  );
}
