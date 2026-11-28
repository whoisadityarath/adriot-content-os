'use client';

import { ExternalLink, Plus, Trash2 } from 'lucide-react';
import { nanoid } from 'nanoid';
import { useState } from 'react';
import type { BrandBrain, Inspiration, Platform } from '@/types';
import { PLATFORMS } from '@/lib/constants';
import { Button } from '@/components/ui/button';
import { Badge, Card, CardContent, CardHeader, CardTitle, Input, Label, Select, Textarea } from '@/components/ui/primitives';
import { RichText } from '@/components/common/rich-text';
import { PlatformBadge, PlatformBadges } from '@/components/common/badges';
import { Thumb } from '@/components/content/content-card';
import { formatDuration } from '@/lib/utils/format';
import type { SaveBrand } from './brand-brain';

type TabProps = { brand: BrandBrain; save: SaveBrand };

function AddInspiration({ onAdd }: { onAdd: (i: Inspiration) => void }) {
  const [url, setUrl] = useState('');
  const [creator, setCreator] = useState('');
  const [platform, setPlatform] = useState<Platform | 'other'>('instagram');
  const [steal, setSteal] = useState('');
  const [tags, setTags] = useState('');
  let valid = false;
  try {
    valid = !!new URL(url);
  } catch {
    valid = false;
  }
  return (
    <Card className="mb-4 p-4">
      <form
        className="grid gap-3 md:grid-cols-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (!valid) return;
          onAdd({ id: nanoid(), url, creator: creator || 'Unknown creator', platform, whatToSteal: steal, tags: tags.split(',').map((t) => t.trim()).filter(Boolean), imageUrl: '/placeholder/thumb-6.svg' });
          setUrl(''); setCreator(''); setSteal(''); setTags('');
        }}
      >
        <div className="space-y-1"><Label htmlFor="ins-url">Link</Label><Input id="ins-url" type="url" placeholder="https://…" value={url} onChange={(e) => setUrl(e.target.value)} /></div>
        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-1"><Label htmlFor="ins-creator">Creator</Label><Input id="ins-creator" value={creator} onChange={(e) => setCreator(e.target.value)} /></div>
          <div className="space-y-1">
            <Label htmlFor="ins-platform">Platform</Label>
            <Select id="ins-platform" value={platform} onChange={(e) => setPlatform(e.target.value as Platform | 'other')}>
              {PLATFORMS.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
              <option value="other">Other</option>
            </Select>
          </div>
        </div>
        <div className="space-y-1"><Label htmlFor="ins-steal">What to steal</Label><Input id="ins-steal" value={steal} onChange={(e) => setSteal(e.target.value)} /></div>
        <div className="flex items-end gap-2">
          <div className="flex-1 space-y-1"><Label htmlFor="ins-tags">Tags (comma separated)</Label><Input id="ins-tags" value={tags} onChange={(e) => setTags(e.target.value)} /></div>
          <Button type="submit" disabled={!valid}><Plus /> Add by URL</Button>
        </div>
      </form>
    </Card>
  );
}

export function InspirationTab({ brand, save }: TabProps) {
  const list = brand.inspirations;
  return (
    <div>
      <AddInspiration onAdd={(i) => save({ inspirations: [i, ...list] }, 'Added inspiration')} />
      <div className="columns-1 gap-4 sm:columns-2 xl:columns-3">
        {list.map((ins, n) => (
          <Card key={ins.id} className="mb-4 break-inside-avoid p-3">
            <Thumb src={ins.imageUrl} alt="" className={n % 2 ? 'aspect-square w-full' : 'aspect-video w-full'} />
            <div className="mt-2 flex items-center justify-between gap-2">
              <p className="text-sm font-medium">{ins.creator}</p>
              {ins.platform === 'other' ? <Badge>Other</Badge> : <PlatformBadge platform={ins.platform} />}
            </div>
            <p className="mt-1 text-sm text-muted-foreground"><span className="font-medium text-foreground">What to steal:</span> {ins.whatToSteal || '–'}</p>
            <div className="mt-2 flex flex-wrap gap-1">{ins.tags.map((t) => <Badge key={t}>{t}</Badge>)}</div>
            <div className="mt-2 flex items-center justify-between">
              <a href={ins.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-accent hover:underline">Open <ExternalLink className="size-3" /></a>
              <Button variant="ghost" size="icon" aria-label={`Remove ${ins.creator}`} onClick={() => save({ inspirations: list.filter((x) => x.id !== ins.id) }, 'Removed inspiration')}><Trash2 /></Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

export function FormatsTab({ brand, save }: TabProps) {
  const formats = brand.formats;
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {formats.map((f, i) => (
        <Card key={`${f.id}-${brand.version}`}>
          <CardHeader>
            <CardTitle>{f.name}</CardTitle>
            <PlatformBadges platforms={f.platforms} />
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p className="text-xs text-muted-foreground">
              Length: {f.lengthSec[1] ? `${formatDuration(f.lengthSec[0])}–${formatDuration(f.lengthSec[1])}` : 'Text format'}
            </p>
            <div>
              <p className="mb-1 text-xs font-medium text-muted-foreground">Structure</p>
              <ol className="flex flex-wrap gap-1">
                {f.structure.map((s, n) => <li key={s}><Badge>{n + 1}. {s}</Badge></li>)}
              </ol>
            </div>
            {f.shotListTemplate.length > 0 && (
              <div>
                <p className="mb-1 text-xs font-medium text-muted-foreground">Shot list template</p>
                <ul className="space-y-0.5 text-xs">
                  {f.shotListTemplate.map((s) => <li key={s.n}>{s.n}. {s.description} · {s.framing} · {s.durationSec}s</li>)}
                </ul>
              </div>
            )}
            <div className="space-y-1">
              <Label htmlFor={`notes-${f.id}`}>Editing notes</Label>
              <Textarea id={`notes-${f.id}`} defaultValue={f.editingNotes} onBlur={(e) => e.target.value !== f.editingNotes && save({ formats: formats.map((x, j) => (j === i ? { ...x, editingNotes: e.target.value } : x)) }, `Edited format: ${f.name}`)} />
            </div>
          </CardContent>
        </Card>
      ))}
      <Card className="flex items-center justify-center border-dashed p-6">
        <Button
          variant="outline"
          onClick={() => save({ formats: [...formats, { id: `f_${nanoid(6)}`, name: 'New format', structure: ['Hook', 'Body', 'CTA'], lengthSec: [30, 60], platforms: ['instagram'], shotListTemplate: [], editingNotes: '' }] }, 'Added a format')}
        >
          <Plus /> Add format
        </Button>
      </Card>
    </div>
  );
}

export function EditingGuideTab({ brand, save }: TabProps) {
  const guide = brand.editingGuide;
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {guide.sections.map((s, i) => (
        <Card key={s.id}>
          <CardHeader><CardTitle>{s.title}</CardTitle></CardHeader>
          <CardContent>
            <RichText key={`${s.id}-${brand.version}`} label={s.title} value={s.body} onSave={(body) => save({ editingGuide: { ...guide, sections: guide.sections.map((x, j) => (j === i ? { ...x, body } : x)) } }, `Edited ${s.title}`)} />
          </CardContent>
        </Card>
      ))}
      <Card className="lg:col-span-2">
        <CardHeader><CardTitle>Reference clips</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <ul className="space-y-1 text-sm">
            {guide.referenceClips.map((c) => (
              <li key={c.id} className="flex items-center justify-between gap-2">
                <a href={c.url} target="_blank" rel="noreferrer" className="text-accent hover:underline">{c.title}</a>
                <Button variant="ghost" size="icon" aria-label={`Remove ${c.title}`} onClick={() => save({ editingGuide: { ...guide, referenceClips: guide.referenceClips.filter((x) => x.id !== c.id) } }, 'Removed a reference clip')}><Trash2 /></Button>
              </li>
            ))}
          </ul>
          <form
            className="flex flex-wrap gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (!title || !url) return;
              save({ editingGuide: { ...guide, referenceClips: [...guide.referenceClips, { id: nanoid(), title, url }] } }, 'Added a reference clip');
              setTitle(''); setUrl('');
            }}
          >
            <Input aria-label="Clip title" placeholder="Title" className="max-w-48" value={title} onChange={(e) => setTitle(e.target.value)} />
            <Input aria-label="Clip URL" placeholder="https://…" type="url" className="max-w-xs" value={url} onChange={(e) => setUrl(e.target.value)} />
            <Button type="submit" variant="outline"><Plus /> Add clip</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
