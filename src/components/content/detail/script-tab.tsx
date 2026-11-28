'use client';

import { Plus, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import type { ContentPiece, Shot } from '@/types';
import { repos, type ScriptSection } from '@/lib/data';
import { formatDate } from '@/lib/utils/format';
import { Button } from '@/components/ui/button';
import { Card, Input, Select, tableClass } from '@/components/ui/primitives';
import { RichText } from '@/components/common/rich-text';
import { OwnerAvatar, ownerName } from '@/components/common/badges';
import { EmptyState } from '@/components/common/states';
import { cn } from '@/lib/utils/cn';

function ShotList({ piece }: { piece: ContentPiece }) {
  const save = (shotList: Shot[]) => repos.content.update(piece.id, { shotList });
  const edit = (i: number, patch: Partial<Shot>) => save(piece.shotList.map((s, j) => (j === i ? { ...s, ...patch } : s)));
  return (
    <Card className="overflow-x-auto">
      <div className="flex items-center justify-between px-3 py-2">
        <h3 className="text-sm font-semibold">Shot list</h3>
        <Button size="sm" variant="outline" onClick={() => save([...piece.shotList, { n: piece.shotList.length + 1, description: '', framing: 'Medium', durationSec: 5 }])}>
          <Plus /> Add shot
        </Button>
      </div>
      <table className={tableClass.table}>
        <thead>
          <tr>
            <th className={tableClass.th}>#</th>
            <th className={tableClass.th}>Description</th>
            <th className={tableClass.th}>Framing</th>
            <th className={tableClass.th}>B-roll</th>
            <th className={tableClass.th}>Sec</th>
          </tr>
        </thead>
        <tbody>
          {piece.shotList.map((s, i) => (
            <tr key={`${piece.id}-${i}-${piece.updatedAt}`}>
              <td className={tableClass.td}>{s.n}</td>
              <td className={tableClass.td}>
                <Input aria-label={`Shot ${s.n} description`} defaultValue={s.description} onBlur={(e) => e.target.value !== s.description && edit(i, { description: e.target.value })} />
              </td>
              <td className={tableClass.td}>
                <Input aria-label={`Shot ${s.n} framing`} defaultValue={s.framing} className="w-32" onBlur={(e) => e.target.value !== s.framing && edit(i, { framing: e.target.value })} />
              </td>
              <td className={tableClass.td}>
                <Input aria-label={`Shot ${s.n} b-roll`} defaultValue={s.broll ?? ''} className="w-36" onBlur={(e) => e.target.value !== (s.broll ?? '') && edit(i, { broll: e.target.value || undefined })} />
              </td>
              <td className={tableClass.td}>
                <Input aria-label={`Shot ${s.n} duration`} type="number" min={1} defaultValue={s.durationSec} className="w-20" onBlur={(e) => Number(e.target.value) !== s.durationSec && edit(i, { durationSec: Number(e.target.value) })} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {piece.shotList.length === 0 && <p className="p-3 text-sm text-muted-foreground">No shots yet.</p>}
    </Card>
  );
}

export function ScriptTab({ piece }: { piece: ContentPiece }) {
  const versions = piece.scriptVersions;
  const [viewing, setViewing] = useState<string>();
  const [section, setSection] = useState<ScriptSection>('hook');
  const [busy, setBusy] = useState(false);
  const latest = versions.at(-1);
  const shown = versions.find((v) => v.id === viewing) ?? latest;
  const isLatest = shown?.id === latest?.id;

  const regenerate = async () => {
    setBusy(true);
    await repos.content.regenerateSection(piece.id, section);
    setBusy(false);
    setViewing(undefined);
    toast.success(`Script Writer rewrote the ${section}`);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">
          {shown ? `v${versions.indexOf(shown) + 1} by ${ownerName(shown.author)} · ${formatDate(shown.createdAt, 'datetime')}` : 'No script yet'}
        </p>
        <div className="flex items-center gap-2">
          <Select aria-label="Section to regenerate" className="w-28" value={section} onChange={(e) => setSection(e.target.value as ScriptSection)}>
            <option value="hook">Hook</option>
            <option value="body">Body</option>
            <option value="cta">CTA</option>
          </Select>
          <Button variant="outline" size="sm" onClick={regenerate} disabled={busy}>
            <Sparkles /> {busy ? 'Regenerating…' : 'Regenerate section'}
          </Button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_200px]">
        {shown || !versions.length ? (
          <div>
            <RichText
              key={shown?.id ?? 'new'}
              label="Script"
              minHeight="min-h-64"
              value={shown?.body ?? '<h2>Hook</h2><p></p><h2>Body</h2><p></p><h2>CTA</h2><p></p>'}
              onSave={isLatest || !shown ? (html) => repos.content.saveScript(piece.id, html).then(() => toast.success('Saved as a new version')) : undefined}
            />
            {!isLatest && <p className="mt-2 text-xs text-muted-foreground">Viewing an old version (read only).</p>}
          </div>
        ) : (
          <EmptyState title="No script" />
        )}
        <div>
          <h3 className="mb-2 text-xs font-medium text-muted-foreground">Version history</h3>
          <ul className="space-y-1">
            {[...versions].reverse().map((v) => {
              const n = versions.indexOf(v) + 1;
              return (
                <li key={v.id}>
                  <button
                    type="button"
                    onClick={() => setViewing(v.id)}
                    className={cn('flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs hover:bg-muted', shown?.id === v.id && 'bg-muted')}
                  >
                    <OwnerAvatar owner={v.author} />
                    <span>
                      v{n}
                      <span className="block text-muted-foreground">{formatDate(v.createdAt, 'short')}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <ShotList piece={piece} />
    </div>
  );
}
