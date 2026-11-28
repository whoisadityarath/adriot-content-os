'use client';

import { FileText, Film, Image as ImageIcon, Music, Upload } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import type { Asset, AssetFolder, AssetType } from '@/types';
import { repos } from '@/lib/data';
import { useAssets, useContentList } from '@/hooks/use-data';
import { useQueryParams } from '@/hooks/use-query-params';
import { formatDuration } from '@/lib/utils/format';
import { cn } from '@/lib/utils/cn';
import { Card, Input, PageHeader, Select } from '@/components/ui/primitives';
import { DataState, EmptyState, GridSkeleton } from '@/components/common/states';
import { Thumb } from '@/components/content/content-card';
import { AssetPreview } from './asset-preview';

export const FOLDERS: { id: AssetFolder; label: string }[] = [
  { id: 'raw', label: 'Raw Footage' },
  { id: 'edits', label: 'Edits' },
  { id: 'thumbnails', label: 'Thumbnails' },
  { id: 'broll', label: 'B-roll' },
  { id: 'audio', label: 'Music/SFX' },
  { id: 'brand', label: 'Brand Assets' },
];

const TYPE_ICON: Record<AssetType, typeof Film> = { video: Film, image: ImageIcon, audio: Music, doc: FileText };

function typeFromFile(file: File): AssetType {
  if (file.type.startsWith('video')) return 'video';
  if (file.type.startsWith('image')) return 'image';
  if (file.type.startsWith('audio')) return 'audio';
  return 'doc';
}

function Dropzone({ folder }: { folder: AssetFolder }) {
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    for (const file of Array.from(files)) {
      // Mock upload: object URLs live only for this browser session.
      await repos.assets.create({ name: file.name, folder, type: typeFromFile(file), url: URL.createObjectURL(file), sizeBytes: file.size });
    }
    toast.success(`Uploaded ${files.length} file${files.length > 1 ? 's' : ''} (mock)`);
  };
  return (
    <button
      type="button"
      onClick={() => input.current?.click()}
      onDragOver={(e) => { e.preventDefault(); setOver(true); }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); void upload(e.dataTransfer.files); }}
      className={cn('mb-4 flex w-full flex-col items-center justify-center gap-1 rounded-lg border border-dashed p-5 text-sm text-muted-foreground hover:bg-muted/40', over && 'border-accent bg-accent/5')}
    >
      <Upload className="size-5" aria-hidden />
      Drop files here or click to upload to {FOLDERS.find((f) => f.id === folder)?.label}
      <span className="text-xs">Mock upload: previews last for this session only.</span>
      <input ref={input} type="file" multiple className="hidden" onChange={(e) => { void upload(e.target.files); e.target.value = ''; }} />
    </button>
  );
}

export function Studio() {
  const assets = useAssets();
  const content = useContentList();
  const { get, set } = useQueryParams();
  const [previewId, setPreviewId] = useState<string>();
  const folder = (get('folder') ?? 'raw') as AssetFolder;
  const type = get('type') ?? '';
  const q = get('q') ?? '';
  const tag = get('tag') ?? '';

  const inFolder = useMemo(() => (assets.data ?? []).filter((a) => a.folder === folder), [assets.data, folder]);
  const tags = useMemo(() => [...new Set(inFolder.flatMap((a) => a.tags))].sort(), [inFolder]);
  const shown = inFolder.filter(
    (a) => (!type || a.type === type) && (!tag || a.tags.includes(tag)) && (!q || a.name.toLowerCase().includes(q.toLowerCase())),
  );
  const preview = (assets.data ?? []).find((a) => a.id === previewId);
  const titleOf = (id: string) => content.data?.find((c) => c.id === id)?.title;

  return (
    <div>
      <PageHeader title="Studio" description="Footage, edits, thumbnails and brand assets." />
      <div className="grid gap-4 md:grid-cols-[200px_minmax(0,1fr)]">
        <nav aria-label="Folders">
          <ul className="flex gap-1 overflow-x-auto md:flex-col">
            {FOLDERS.map((f) => {
              const count = (assets.data ?? []).filter((a) => a.folder === f.id).length;
              return (
                <li key={f.id}>
                  <button
                    type="button"
                    onClick={() => set({ folder: f.id === 'raw' ? undefined : f.id, tag: undefined })}
                    aria-current={folder === f.id}
                    className={cn('flex w-full items-center justify-between gap-3 whitespace-nowrap rounded-md px-3 py-1.5 text-sm hover:bg-muted', folder === f.id && 'bg-muted font-medium')}
                  >
                    {f.label} <span className="text-xs text-muted-foreground">{count}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="min-w-0">
          <div className="mb-4 flex flex-wrap gap-2">
            <Input aria-label="Search assets" placeholder="Search…" className="max-w-xs" value={q} onChange={(e) => set({ q: e.target.value })} />
            <Select aria-label="Type" className="w-36" value={type} onChange={(e) => set({ type: e.target.value })}>
              <option value="">All types</option>
              <option value="video">Video</option>
              <option value="image">Image</option>
              <option value="audio">Audio</option>
              <option value="doc">Doc</option>
            </Select>
            <Select aria-label="Tag" className="w-36" value={tag} onChange={(e) => set({ tag: e.target.value })}>
              <option value="">All tags</option>
              {tags.map((t) => <option key={t} value={t}>{t}</option>)}
            </Select>
          </div>
          <Dropzone folder={folder} />
          <DataState query={assets} skeleton={<GridSkeleton count={8} className="lg:grid-cols-4" />}>
            {() =>
              shown.length === 0 ? (
                <EmptyState title="No assets here" description="Upload files or change the filters." />
              ) : (
                <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-4">
                  {shown.map((a: Asset) => {
                    const Icon = TYPE_ICON[a.type];
                    return (
                      <Card key={a.id} className="overflow-hidden">
                        <button type="button" className="block w-full text-left" onClick={() => setPreviewId(a.id)} aria-label={`Preview ${a.name}`}>
                          <Thumb src={a.thumbUrl} alt="" className="aspect-video w-full rounded-none" />
                          <div className="p-2">
                            <p className="flex items-center gap-1 truncate text-xs font-medium"><Icon className="size-3 shrink-0" aria-hidden /> {a.name}</p>
                            <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                              {a.durationSec ? `${formatDuration(a.durationSec)} · ` : ''}
                              {a.contentIds.length ? `Linked: ${titleOf(a.contentIds[0]) ?? a.contentIds[0]}` : 'Not linked'}
                            </p>
                          </div>
                        </button>
                      </Card>
                    );
                  })}
                </div>
              )
            }
          </DataState>
        </div>
      </div>
      <AssetPreview asset={preview} content={content.data ?? []} onClose={() => setPreviewId(undefined)} />
    </div>
  );
}
