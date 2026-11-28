'use client';

import { Link2, ShieldCheck, Unlink } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import type { Asset, ContentPiece } from '@/types';
import { repos } from '@/lib/data';
import { useAssets } from '@/hooks/use-data';
import { formatCompact, formatDuration, formatPercent } from '@/lib/utils/format';
import { Button } from '@/components/ui/button';
import { Card, Select, tableClass } from '@/components/ui/primitives';
import { EmptyState, ListSkeleton } from '@/components/common/states';
import { PlatformBadge } from '@/components/common/badges';
import { QAChecklist } from '../qa-checklist';
import { Thumb } from '../content-card';

const FOLDER_LABEL: Record<Asset['folder'], string> = {
  raw: 'Raw footage',
  edits: 'Edits',
  thumbnails: 'Thumbnails',
  broll: 'B-roll',
  audio: 'Music/SFX',
  brand: 'Brand assets',
};

export function AssetsTab({ piece }: { piece: ContentPiece }) {
  const assets = useAssets();
  const [pick, setPick] = useState('');
  if (assets.loading) return <ListSkeleton />;
  const linked = (assets.data ?? []).filter((a) => piece.assetIds.includes(a.id));
  const available = (assets.data ?? []).filter((a) => !piece.assetIds.includes(a.id));
  const groups = Object.entries(FOLDER_LABEL).map(([folder, label]) => ({ label, items: linked.filter((a) => a.folder === folder) }));

  return (
    <div className="space-y-4">
      <form
        className="flex flex-wrap gap-2"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!pick) return;
          await repos.assets.link(pick, piece.id);
          setPick('');
          toast.success('Asset linked');
        }}
      >
        <Select aria-label="Asset from Studio" className="max-w-sm" value={pick} onChange={(e) => setPick(e.target.value)}>
          <option value="">Link an asset from Studio…</option>
          {available.map((a) => <option key={a.id} value={a.id}>{FOLDER_LABEL[a.folder]} · {a.name}</option>)}
        </Select>
        <Button type="submit" variant="outline" disabled={!pick}><Link2 /> Link</Button>
      </form>
      {linked.length === 0 && <EmptyState title="No linked assets" description="Link footage, edits, thumbnails and captions from Studio." />}
      {groups.filter((g) => g.items.length).map((g) => (
        <section key={g.label}>
          <h3 className="mb-2 text-xs font-medium text-muted-foreground">{g.label}</h3>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {g.items.map((a) => (
              <Card key={a.id} className="p-2">
                <Thumb src={a.thumbUrl} alt="" className="aspect-video w-full" />
                <p className="mt-1 truncate text-xs font-medium">{a.name}</p>
                <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                  {a.durationSec ? formatDuration(a.durationSec) : a.type}
                  <button type="button" className="inline-flex items-center gap-1 hover:text-danger" onClick={() => repos.assets.unlink(a.id, piece.id)}>
                    <Unlink className="size-3" /> Unlink
                  </button>
                </div>
              </Card>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

export function QATab({ piece }: { piece: ContentPiece }) {
  const [busy, setBusy] = useState(false);
  const run = async () => {
    setBusy(true);
    const r = await repos.content.runQA(piece.id);
    setBusy(false);
    toast.success(`Brand QA scored ${r.score}/100`);
  };
  return (
    <div className="space-y-4">
      <Button variant="outline" size="sm" onClick={run} disabled={busy}>
        <ShieldCheck /> {busy ? 'Checking…' : piece.qa ? 'Run Brand QA again' : 'Run Brand QA'}
      </Button>
      {piece.qa ? <QAChecklist report={piece.qa} /> : <EmptyState title="No QA report yet" description="Brand QA runs when a draft reaches the Brand QA stage." />}
    </div>
  );
}

export function PerformanceTab({ piece }: { piece: ContentPiece }) {
  const live = piece.versions.filter((v) => v.publishedAt);
  if (!live.length) return <EmptyState title="Not live yet" description="Metrics appear here once a platform version is published." />;
  const cols: [string, (m: NonNullable<ContentPiece['versions'][number]['metrics']>) => string][] = [
    ['Views', (m) => formatCompact(m.views)],
    ['Likes', (m) => formatCompact(m.likes)],
    ['Comments', (m) => formatCompact(m.comments)],
    ['Shares', (m) => formatCompact(m.shares ?? m.reposts)],
    ['Saves', (m) => formatCompact(m.saves ?? m.bookmarks)],
    ['Eng. rate', (m) => formatPercent(m.views ? (((m.likes ?? 0) + (m.comments ?? 0) + (m.shares ?? 0)) / m.views) * 100 : undefined)],
    ['Follows', (m) => formatCompact(m.followsGained)],
  ];
  return (
    <Card className="overflow-x-auto">
      <table className={tableClass.table}>
        <thead>
          <tr>
            <th className={tableClass.th}>Platform</th>
            {cols.map(([l]) => <th key={l} className={tableClass.th}>{l}</th>)}
          </tr>
        </thead>
        <tbody>
          {live.map((v) => (
            <tr key={v.id}>
              <td className={tableClass.td}><PlatformBadge platform={v.platform} full /></td>
              {cols.map(([l, f]) => <td key={l} className={tableClass.td}>{v.metrics ? f(v.metrics) : '–'}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}
