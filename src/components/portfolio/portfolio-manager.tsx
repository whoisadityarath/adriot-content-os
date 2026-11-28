'use client';

import { closestCenter, DndContext, KeyboardSensor, PointerSensor, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import Link from 'next/link';
import { ExternalLink, GripVertical, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import type { ContentPiece, PortfolioItem, PortfolioSection } from '@/types';
import { repos } from '@/lib/data';
import { useContentList, usePortfolio } from '@/hooks/use-data';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, PageHeader, Select, Textarea } from '@/components/ui/primitives';
import { Switch } from '@/components/ui/controls';
import { DataState, EmptyState, ListSkeleton } from '@/components/common/states';
import { StagePill } from '@/components/common/badges';

const SECTIONS: { id: PortfolioSection; label: string }[] = [
  { id: 'featured', label: 'Featured' },
  { id: 'videos', label: 'Videos' },
  { id: 'writing', label: 'Writing' },
  { id: 'results', label: 'Results' },
];

function SortableRow({ item, piece, onChange, onRemove }: { item: PortfolioItem; piece?: ContentPiece; onChange: (p: Partial<PortfolioItem>) => void; onRemove: () => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: item.contentId });
  return (
    <li ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition }} className={`rounded-md border bg-card p-3 ${isDragging ? 'shadow-lg' : ''}`}>
      <div className="flex items-start gap-2">
        <button type="button" className="mt-1 cursor-grab text-muted-foreground" aria-label={`Reorder ${piece?.title ?? ''}`} {...attributes} {...listeners}>
          <GripVertical className="size-4" />
        </button>
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-medium">{piece?.title ?? 'Removed piece'}</p>
            <div className="flex items-center gap-2">
              <Select aria-label="Section" className="h-8 w-32 text-xs" value={item.section} onChange={(e) => onChange({ section: e.target.value as PortfolioSection })}>
                {SECTIONS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
              </Select>
              <label className="flex items-center gap-1.5 text-xs">
                <Switch checked={item.visible} onCheckedChange={(visible) => onChange({ visible })} aria-label="Visible on public page" /> Visible
              </label>
              <Button variant="ghost" size="icon" aria-label="Remove from portfolio" onClick={onRemove}><Trash2 /></Button>
            </div>
          </div>
          <Textarea aria-label="Case-study blurb" className="min-h-16" value={item.blurb} onChange={(e) => onChange({ blurb: e.target.value })} />
        </div>
      </div>
    </li>
  );
}

function Editor({ initial, content }: { initial: PortfolioItem[]; content: ContentPiece[] }) {
  const [items, setItems] = useState(initial);
  const [dirty, setDirty] = useState(false);
  const sensors = useSensors(useSensor(PointerSensor), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));
  const update = (next: PortfolioItem[]) => { setItems(next); setDirty(true); };
  const candidates = content.filter((c) => c.stage === 'live' && !items.some((i) => i.contentId === c.id));

  const onDragEnd = (e: DragEndEvent) => {
    if (!e.over || e.active.id === e.over.id) return;
    const from = items.findIndex((i) => i.contentId === e.active.id);
    const to = items.findIndex((i) => i.contentId === e.over!.id);
    update(arrayMove(items, from, to));
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
      <Card>
        <CardHeader>
          <CardTitle>Portfolio ({items.length})</CardTitle>
          <Button size="sm" disabled={!dirty} onClick={async () => { await repos.portfolio.save(items); setDirty(false); toast.success('Portfolio saved'); }}>Save</Button>
        </CardHeader>
        <CardContent>
          {items.length === 0 ? (
            <EmptyState title="No pieces yet" description="Add live pieces from the right." />
          ) : (
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
              <SortableContext items={items.map((i) => i.contentId)} strategy={verticalListSortingStrategy}>
                <ul className="space-y-2">
                  {items.map((item, idx) => (
                    <SortableRow
                      key={item.contentId}
                      item={item}
                      piece={content.find((c) => c.id === item.contentId)}
                      onChange={(p) => update(items.map((x, j) => (j === idx ? { ...x, ...p } : x)))}
                      onRemove={() => update(items.filter((_, j) => j !== idx))}
                    />
                  ))}
                </ul>
              </SortableContext>
            </DndContext>
          )}
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle>Live pieces</CardTitle></CardHeader>
        <CardContent>
          {candidates.length === 0 ? (
            <p className="text-sm text-muted-foreground">All live pieces are already in the portfolio.</p>
          ) : (
            <ul className="space-y-2">
              {candidates.map((c) => (
                <li key={c.id} className="flex items-center justify-between gap-2 text-sm">
                  <span className="min-w-0">
                    <span className="block truncate">{c.title}</span>
                    <StagePill stage={c.stage} />
                  </span>
                  <Button size="sm" variant="outline" onClick={() => update([...items, { contentId: c.id, section: 'videos', order: items.length, blurb: '', visible: true }])}>
                    <Plus /> Add
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export function PortfolioManager() {
  const portfolio = usePortfolio();
  const content = useContentList();
  return (
    <div>
      <PageHeader
        title="Portfolio"
        description="Curate the public portfolio. Drag to reorder."
        actions={<Button variant="outline" size="sm" asChild><Link href="/p" target="_blank">View public page <ExternalLink /></Link></Button>}
      />
      <DataState query={portfolio} skeleton={<ListSkeleton />}>
        {(items) => (content.data ? <Editor key={JSON.stringify(items)} initial={items} content={content.data} /> : <ListSkeleton />)}
      </DataState>
    </div>
  );
}
