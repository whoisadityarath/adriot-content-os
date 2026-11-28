'use client';

import { LayoutGrid, List, Radio } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { Idea } from '@/types';
import { useIdeas, usePillars, useSignals } from '@/hooks/use-data';
import { useQueryParams } from '@/hooks/use-query-params';
import { isPlatform, PLATFORMS, SOURCE_LABEL } from '@/lib/constants';
import { useUi } from '@/lib/ui-store';
import { Button } from '@/components/ui/button';
import { Input, PageHeader, Select } from '@/components/ui/primitives';
import { DataState, EmptyState, ListSkeleton } from '@/components/common/states';
import { IdeaCards, IdeaTable, type SortKey } from './idea-list';
import { ExpandSheet, SignalsSheet } from './idea-panels';

export function IdeaBank() {
  const ideas = useIdeas();
  const pillars = usePillars();
  const signals = useSignals();
  const { get, set } = useQueryParams();
  const { setNewIdea } = useUi();
  const [signalsOpen, setSignalsOpen] = useState(false);
  const [expandId, setExpandId] = useState<string>();
  const [selectedId, setSelectedId] = useState<string>();

  const view = get('view') === 'cards' ? 'cards' : 'table';
  const status = get('status') ?? 'new';
  const sort = (get('sort') ?? 'score') as SortKey;
  const dir = get('dir') === 'asc' ? 'asc' : 'desc';
  const minScore = Number(get('min') ?? 0);
  const q = get('q') ?? '';

  const filtered = useMemo(() => {
    const platform = get('platform');
    const list = (ideas.data ?? []).filter(
      (i) =>
        (status === 'all' || i.status === status) &&
        (!get('pillar') || i.pillarId === get('pillar')) &&
        (!isPlatform(platform) || i.platforms.includes(platform)) &&
        (!get('source') || i.source === get('source')) &&
        i.score.total >= minScore &&
        (!q || i.title.toLowerCase().includes(q.toLowerCase())),
    );
    const val = (i: Idea): string | number =>
      sort === 'score' ? i.score.total : sort === 'created' ? i.createdAt : sort === 'effort' ? 'SML'.indexOf(i.effort) : (i[sort] ?? '');
    return list.sort((a, b) => {
      const [x, y] = [val(a), val(b)];
      const c = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y));
      return dir === 'asc' ? c : -c;
    });
  }, [ideas.data, get, status, minScore, q, sort, dir]);

  const onSort = (key: SortKey) => set({ sort: key, dir: sort === key && dir === 'desc' ? 'asc' : 'desc' });
  const selected = (ideas.data ?? []).find((i) => i.id === selectedId);

  return (
    <div>
      <PageHeader
        title="Idea Bank"
        description="Ranked backlog. Promote the best ideas into the pipeline."
        actions={
          <>
            <Button variant="outline" size="sm" onClick={() => setSignalsOpen(true)}>
              <Radio /> Signals
            </Button>
            <div className="flex rounded-md border p-0.5" role="group" aria-label="View">
              <Button variant={view === 'table' ? 'secondary' : 'ghost'} size="sm" onClick={() => set({ view: undefined })} aria-pressed={view === 'table'}>
                <List /> Table
              </Button>
              <Button variant={view === 'cards' ? 'secondary' : 'ghost'} size="sm" onClick={() => set({ view: 'cards' })} aria-pressed={view === 'cards'}>
                <LayoutGrid /> Cards
              </Button>
            </div>
            <Button size="sm" onClick={() => setNewIdea(true)}>Quick add</Button>
          </>
        }
      />

      <div className="mb-4 grid grid-cols-2 gap-2 md:grid-cols-3 xl:grid-cols-6">
        <Input aria-label="Search ideas" placeholder="Search…" value={q} onChange={(e) => set({ q: e.target.value })} />
        <Select aria-label="Pillar" value={get('pillar') ?? ''} onChange={(e) => set({ pillar: e.target.value })}>
          <option value="">All pillars</option>
          {pillars.data?.map((p) => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </Select>
        <Select aria-label="Platform" value={get('platform') ?? ''} onChange={(e) => set({ platform: e.target.value })}>
          <option value="">All platforms</option>
          {PLATFORMS.map((p) => (
            <option key={p.id} value={p.id}>{p.label}</option>
          ))}
        </Select>
        <Select aria-label="Source" value={get('source') ?? ''} onChange={(e) => set({ source: e.target.value })}>
          <option value="">All sources</option>
          {Object.entries(SOURCE_LABEL).map(([k, v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
        </Select>
        <Select aria-label="Status" value={status} onChange={(e) => set({ status: e.target.value === 'new' ? undefined : e.target.value })}>
          <option value="new">New</option>
          <option value="promoted">Promoted</option>
          <option value="archived">Archived</option>
          <option value="all">All statuses</option>
        </Select>
        <Select aria-label="Minimum score" value={String(minScore)} onChange={(e) => set({ min: e.target.value === '0' ? undefined : e.target.value })}>
          <option value="0">Any score</option>
          <option value="60">Score 60+</option>
          <option value="70">Score 70+</option>
          <option value="80">Score 80+</option>
        </Select>
      </div>

      <DataState query={ideas} skeleton={<ListSkeleton rows={10} />}>
        {() =>
          filtered.length === 0 ? (
            <EmptyState title="No ideas match these filters" description="Clear a filter or add a new idea." />
          ) : view === 'cards' ? (
            <IdeaCards ideas={filtered} pillars={pillars.data ?? []} onExpand={setExpandId} onSignals={(id) => { setSelectedId(id); setSignalsOpen(true); }} />
          ) : (
            <IdeaTable ideas={filtered} pillars={pillars.data ?? []} sort={sort} dir={dir} onSort={onSort} onExpand={setExpandId} onSignals={(id) => { setSelectedId(id); setSignalsOpen(true); }} />
          )
        }
      </DataState>

      <SignalsSheet
        open={signalsOpen}
        onOpenChange={(o) => { setSignalsOpen(o); if (!o) setSelectedId(undefined); }}
        signals={(signals.data ?? []).filter((s) => !selected || selected.signalIds.includes(s.id))}
        ideaTitle={selected?.title}
      />
      <ExpandSheet ideaId={expandId} onClose={() => setExpandId(undefined)} />
    </div>
  );
}
