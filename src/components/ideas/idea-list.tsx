'use client';

import { Archive, ArrowDown, ArrowUp, ArrowUpRight, Radio, Sparkles } from 'lucide-react';
import { useRouter } from 'next/navigation';
import type { ReactNode } from 'react';
import { toast } from 'sonner';
import type { Idea, Pillar } from '@/types';
import { repos } from '@/lib/data';
import { SOURCE_LABEL } from '@/lib/constants';
import { formatDate } from '@/lib/utils/format';
import { Button } from '@/components/ui/button';
import { Badge, Card, tableClass } from '@/components/ui/primitives';
import { Tooltip } from '@/components/ui/overlays';
import { PillarTag, PlatformBadges, ScoreBadge } from '@/components/common/badges';

export type SortKey = 'title' | 'score' | 'created' | 'effort' | 'source' | 'pillarId';

interface ListProps {
  ideas: Idea[];
  pillars: Pillar[];
  onExpand: (id: string) => void;
  onSignals: (id: string) => void;
}

function ScoreWithBreakdown({ idea }: { idea: Idea }) {
  return (
    <Tooltip
      content={
        <div className="space-y-0.5">
          <p>Trend fit: {idea.score.trend}</p>
          <p>Brand fit: {idea.score.brand}</p>
          <p>Past-performance fit: {idea.score.history}</p>
        </div>
      }
    >
      <button type="button" aria-label={`Score ${idea.score.total}, show breakdown`}>
        <ScoreBadge score={idea.score.total} />
      </button>
    </Tooltip>
  );
}

function useActions() {
  const router = useRouter();
  return {
    promote: async (idea: Idea) => {
      const piece = await repos.ideas.promote(idea.id);
      toast.success('Promoted to pipeline', { action: { label: 'Open', onClick: () => router.push(`/content/${piece.id}`) } });
    },
    archive: async (idea: Idea) => {
      await repos.ideas.archive(idea.id);
      toast('Idea archived');
    },
  };
}

function RowActions({ idea, onExpand, onSignals }: { idea: Idea; onExpand: () => void; onSignals: () => void }) {
  const { promote, archive } = useActions();
  return (
    <div className="flex justify-end gap-1">
      {idea.status === 'new' && (
        <Button size="sm" variant="outline" onClick={() => promote(idea)}>
          <ArrowUpRight /> Promote
        </Button>
      )}
      <Button size="icon" variant="ghost" aria-label="Ask Strategist to expand" title="Ask Strategist to expand" onClick={onExpand}>
        <Sparkles />
      </Button>
      {idea.signalIds.length > 0 && (
        <Button size="icon" variant="ghost" aria-label="Show signals" title="Show signals" onClick={onSignals}>
          <Radio />
        </Button>
      )}
      {idea.status !== 'archived' && (
        <Button size="icon" variant="ghost" aria-label="Archive" title="Archive" onClick={() => archive(idea)}>
          <Archive />
        </Button>
      )}
    </div>
  );
}

export function SortTh({ k, sort, dir, onSort, children }: { k: string; sort: string; dir: 'asc' | 'desc'; onSort: (k: never) => void; children: ReactNode }) {
  return (
    <th className={tableClass.th} aria-sort={sort === k ? (dir === 'asc' ? 'ascending' : 'descending') : 'none'}>
      <button type="button" className="inline-flex items-center gap-1 hover:text-foreground" onClick={() => onSort(k as never)}>
        {children}
        {sort === k && (dir === 'asc' ? <ArrowUp className="size-3" /> : <ArrowDown className="size-3" />)}
      </button>
    </th>
  );
}

export function IdeaTable({ ideas, pillars, sort, dir, onSort, onExpand, onSignals }: ListProps & { sort: SortKey; dir: 'asc' | 'desc'; onSort: (k: SortKey) => void }) {
  const s = { sort, dir, onSort };
  return (
    <Card className="overflow-x-auto">
      <table className={tableClass.table}>
        <thead>
          <tr>
            <SortTh k="title" {...s}>Idea</SortTh>
            <SortTh k="pillarId" {...s}>Pillar</SortTh>
            <SortTh k="source" {...s}>Source</SortTh>
            <th className={tableClass.th}>Platforms</th>
            <SortTh k="score" {...s}>AI score</SortTh>
            <SortTh k="effort" {...s}>Effort</SortTh>
            <SortTh k="created" {...s}>Created</SortTh>
            <th className={tableClass.th}><span className="sr-only">Actions</span></th>
          </tr>
        </thead>
        <tbody>
          {ideas.map((idea) => (
            <tr key={idea.id} className="hover:bg-muted/40">
              <td className={`${tableClass.td} max-w-sm`}>
                <p className="font-medium">{idea.title}</p>
                {idea.hook && <p className="truncate text-xs text-muted-foreground">{idea.hook}</p>}
              </td>
              <td className={tableClass.td}><PillarTag pillar={pillars.find((p) => p.id === idea.pillarId)} /></td>
              <td className={`${tableClass.td} text-xs`}>{SOURCE_LABEL[idea.source]}</td>
              <td className={tableClass.td}><PlatformBadges platforms={idea.platforms} /></td>
              <td className={tableClass.td}><ScoreWithBreakdown idea={idea} /></td>
              <td className={tableClass.td}><Badge>{idea.effort}</Badge></td>
              <td className={`${tableClass.td} whitespace-nowrap text-xs text-muted-foreground`}>{formatDate(idea.createdAt, 'short')}</td>
              <td className={tableClass.td}>
                <RowActions idea={idea} onExpand={() => onExpand(idea.id)} onSignals={() => onSignals(idea.id)} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}

export function IdeaCards({ ideas, pillars, onExpand, onSignals }: ListProps) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {ideas.map((idea) => (
        <Card key={idea.id} className="flex flex-col gap-3 p-4">
          <div className="flex items-start justify-between gap-2">
            <p className="font-medium">{idea.title}</p>
            <ScoreWithBreakdown idea={idea} />
          </div>
          {idea.hook && <p className="text-sm text-muted-foreground">“{idea.hook}”</p>}
          <div className="flex flex-wrap items-center gap-2">
            <PillarTag pillar={pillars.find((p) => p.id === idea.pillarId)} />
            <PlatformBadges platforms={idea.platforms} />
            <Badge>{idea.effort}</Badge>
            <span className="text-xs text-muted-foreground">{SOURCE_LABEL[idea.source]}</span>
          </div>
          <div className="mt-auto border-t pt-2">
            <RowActions idea={idea} onExpand={() => onExpand(idea.id)} onSignals={() => onSignals(idea.id)} />
          </div>
        </Card>
      ))}
    </div>
  );
}
