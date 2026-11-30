'use client';

import Link from 'next/link';
import { Link2, Unlink } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import type { Asset, ContentPiece } from '@/types';
import { repos } from '@/lib/data';
import { formatBytes, formatDate, formatDuration } from '@/lib/utils/format';
import { Button } from '@/components/ui/button';
import { Badge, Select } from '@/components/ui/primitives';
import { Dialog, DialogContent } from '@/components/ui/overlays';
import { ownerName } from '@/components/common/badges';
import { Thumb } from '@/components/content/content-card';

const TOOL_LABEL = { magnific: 'Magnific', canva: 'Canva', camera: 'Camera', upload: 'Upload', other: 'Other' } as const;

export function AssetPreview({ asset, content, onClose }: { asset?: Asset; content: ContentPiece[]; onClose: () => void }) {
  const [pick, setPick] = useState('');
  return (
    <Dialog open={!!asset} onOpenChange={(o) => !o && onClose()}>
      {asset && (
        <DialogContent title={asset.name} className="max-w-2xl">
          {asset.type === 'video' && asset.url.startsWith('blob:') ? (
            <video src={asset.url} controls className="aspect-video w-full rounded-md bg-muted" />
          ) : asset.type === 'audio' && asset.url.startsWith('blob:') ? (
            <audio src={asset.url} controls className="w-full" />
          ) : (
            <Thumb src={asset.type === 'image' ? asset.url : asset.thumbUrl} alt={asset.name} className="aspect-video w-full" />
          )}
          <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-sm sm:grid-cols-3">
            {[
              ['Type', asset.type],
              ['Duration', asset.durationSec ? formatDuration(asset.durationSec) : '–'],
              ['Resolution', asset.width ? `${asset.width}×${asset.height}` : '–'],
              ['Size', formatBytes(asset.sizeBytes)],
              ['Source tool', asset.sourceTool ? TOOL_LABEL[asset.sourceTool] : '–'],
              ['Created by', ownerName(asset.createdBy)],
              ['Created', formatDate(asset.createdAt)],
            ].map(([k, v]) => (
              <div key={k}>
                <dt className="text-xs text-muted-foreground">{k}</dt>
                <dd className="capitalize">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-3 flex flex-wrap gap-1">{asset.tags.map((t) => <Badge key={t}>{t}</Badge>)}</div>

          <div className="mt-4 border-t pt-4">
            <p className="mb-2 text-xs font-medium text-muted-foreground">Linked content</p>
            <ul className="mb-3 space-y-1 text-sm">
              {asset.contentIds.length === 0 && <li className="text-muted-foreground">Not linked to any content piece.</li>}
              {asset.contentIds.map((id) => (
                <li key={id} className="flex items-center justify-between gap-2">
                  <Link href={`/content/${id}`} className="underline decoration-accent decoration-2 underline-offset-4 hover:text-accent">{content.find((c) => c.id === id)?.title ?? id}</Link>
                  <Button variant="ghost" size="sm" onClick={() => repos.assets.unlink(asset.id, id)}><Unlink /> Unlink</Button>
                </li>
              ))}
            </ul>
            <form
              className="flex gap-2"
              onSubmit={async (e) => {
                e.preventDefault();
                if (!pick) return;
                await repos.assets.link(asset.id, pick);
                setPick('');
                toast.success('Linked. It now shows in the content piece’s Assets tab.');
              }}
            >
              <Select aria-label="Content piece" value={pick} onChange={(e) => setPick(e.target.value)}>
                <option value="">Link to a content piece…</option>
                {content.filter((c) => c.stage !== 'archived' && !asset.contentIds.includes(c.id)).map((c) => (
                  <option key={c.id} value={c.id}>{c.title}</option>
                ))}
              </Select>
              <Button type="submit" variant="outline" disabled={!pick}><Link2 /> Link</Button>
            </form>
          </div>
        </DialogContent>
      )}
    </Dialog>
  );
}
