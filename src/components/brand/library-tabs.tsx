'use client';

import { ExternalLink, Plus, Trash2 } from 'lucide-react';
import { nanoid } from 'nanoid';
import { useState } from 'react';
import type { BrandBrain, Inspiration, Platform } from '@/types';
import { PLATFORMS } from '@/lib/constants';
import { Button } from '@/components/ui/button';
import { Badge, Card, CardContent, CardHeader, CardTitle, Input, Label, Select, tableClass, Textarea } from '@/components/ui/primitives';
import { RichText } from '@/components/common/rich-text';
import { PlatformBadge, PlatformBadges } from '@/components/common/badges';
import { formatDuration } from '@/lib/utils/format';
import type { SaveBrand } from './brand-brain';

type TabProps = { brand: BrandBrain; save: SaveBrand };

const EDIT_MODE = { fast: 'Fast · 1.5–3 s shots', ground: 'Ground · 3–6 s shots', still: 'Still · 6–12 s shots' } as const;

function AddInspiration({ onAdd }: { onAdd: (i: Inspiration) => void }) {
  const [url, setUrl] = useState('');
  const [creator, setCreator] = useState('');
  const [platform, setPlatform] = useState<Platform | 'other'>('instagram');
  const [style, setStyle] = useState('');
  const [steal, setSteal] = useState('');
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
          onAdd({ id: nanoid(), url, creator: creator || 'Unknown creator', platform, style, whatToSteal: steal, tags: [] });
          setUrl(''); setCreator(''); setStyle(''); setSteal('');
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
        <div className="space-y-1"><Label htmlFor="ins-style">Style</Label><Input id="ins-style" value={style} onChange={(e) => setStyle(e.target.value)} /></div>
        <div className="flex items-end gap-2">
          <div className="flex-1 space-y-1"><Label htmlFor="ins-steal">Steal this</Label><Input id="ins-steal" value={steal} onChange={(e) => setSteal(e.target.value)} /></div>
          <Button type="submit" disabled={!valid}><Plus /> Add creator</Button>
        </div>
      </form>
    </Card>
  );
}

function PlatformFilter({ value, onChange, counts }: { value: Platform | 'all'; onChange: (v: Platform | 'all') => void; counts: Record<string, number> }) {
  const options: (Platform | 'all')[] = ['all', ...PLATFORMS.map((p) => p.id)];
  return (
    <div className="mb-4 flex flex-wrap gap-1" role="group" aria-label="Filter by platform">
      {options.map((id) => (
        <Button key={id} size="sm" variant={value === id ? 'default' : 'outline'} onClick={() => onChange(id)} aria-pressed={value === id}>
          {id === 'all' ? 'All' : PLATFORMS.find((p) => p.id === id)?.label} <span className="font-mono text-[11px] opacity-70">{counts[id] ?? 0}</span>
        </Button>
      ))}
    </div>
  );
}

function countBy<T>(list: T[], has: (x: T, p: Platform) => boolean): Record<string, number> {
  return Object.fromEntries([['all', list.length], ...PLATFORMS.map((p) => [p.id, list.filter((x) => has(x, p.id)).length])]);
}

export function InspirationTab({ brand, save }: TabProps) {
  const list = brand.inspirations;
  const [platform, setPlatform] = useState<Platform | 'all'>('all');
  const shown = platform === 'all' ? list : list.filter((i) => i.platform === platform);
  return (
    <div>
      <p className="mb-3 text-sm text-muted-foreground">Creators to study: their style and the one thing to steal. Steal the idea, never the look.</p>
      <AddInspiration onAdd={(i) => save({ inspirations: [i, ...list] }, 'Added a creator')} />
      <PlatformFilter value={platform} onChange={setPlatform} counts={countBy(list, (x, p) => x.platform === p)} />
      <Card className="overflow-x-auto">
        <table className={tableClass.table}>
          <thead>
            <tr>
              <th className={tableClass.th}>Creator</th>
              <th className={tableClass.th}>Style</th>
              <th className={tableClass.th}>Steal this</th>
              <th className={tableClass.th}><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            {shown.map((ins) => (
              <tr key={ins.id}>
                <td className={`${tableClass.td} whitespace-nowrap`}>
                  <span className="mr-2">{ins.platform === 'other' ? <Badge>Other</Badge> : <PlatformBadge platform={ins.platform} />}</span>
                  <a href={ins.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-medium hover:underline">
                    {ins.creator} <ExternalLink className="size-3 text-muted-foreground" aria-hidden />
                  </a>
                </td>
                <td className={`${tableClass.td} text-muted-foreground`}>{ins.style || '–'}</td>
                <td className={tableClass.td}>{ins.whatToSteal || '–'}</td>
                <td className={tableClass.td}>
                  <Button variant="ghost" size="icon" aria-label={`Remove ${ins.creator}`} onClick={() => save({ inspirations: list.filter((x) => x.id !== ins.id) }, 'Removed a creator')}><Trash2 /></Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

export function FormatsTab({ brand, save }: TabProps) {
  const formats = brand.formats;
  const [platform, setPlatform] = useState<Platform | 'all'>('all');
  const shown = formats.filter((f) => platform === 'all' || f.platforms.includes(platform));
  return (
    <div>
      <PlatformFilter value={platform} onChange={setPlatform} counts={countBy(formats, (x, p) => x.platforms.includes(p))} />
      <div className="grid gap-4 lg:grid-cols-2">
        {shown.map((f) => {
          const i = formats.indexOf(f);
          return (
            <Card key={`${f.id}-${brand.version}`}>
              <CardHeader>
                <CardTitle>{f.name}</CardTitle>
                <PlatformBadges platforms={f.platforms} />
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                {f.recipe && <p>{f.recipe}</p>}
                <p className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
                  <span>Length: <span className="font-mono">{f.lengthSec[1] ? `${formatDuration(f.lengthSec[0])}–${formatDuration(f.lengthSec[1])}` : 'text'}</span></span>
                  {f.editMode && <span>Edit mode: {EDIT_MODE[f.editMode]}</span>}
                  {f.studied && <span>Study: {f.studied}</span>}
                </p>
                {f.example && <p className="text-xs text-muted-foreground">Example: <span className="font-serif text-base italic text-foreground">{f.example}</span></p>}
                <div>
                  <p className="mb-1 text-xs font-medium text-muted-foreground">Structure</p>
                  <ol className="flex flex-wrap gap-1">
                    {f.structure.map((s, n) => <li key={`${s}-${n}`}><Badge>{n + 1}. {s}</Badge></li>)}
                  </ol>
                </div>
                {f.shotListTemplate.length > 0 && (
                  <details>
                    <summary className="cursor-pointer text-xs font-medium text-muted-foreground">Shot list template ({f.shotListTemplate.length} shots)</summary>
                    <ul className="mt-1 space-y-0.5 text-xs">
                      {f.shotListTemplate.map((s) => <li key={s.n}>{s.n}. {s.description} · {s.framing} · <span className="font-mono">{s.durationSec}s</span></li>)}
                    </ul>
                  </details>
                )}
                <div className="space-y-1">
                  <Label htmlFor={`notes-${f.id}`}>Editing notes</Label>
                  <Textarea id={`notes-${f.id}`} defaultValue={f.editingNotes} onBlur={(e) => e.target.value !== f.editingNotes && save({ formats: formats.map((x, j) => (j === i ? { ...x, editingNotes: e.target.value } : x)) }, `Edited format: ${f.name}`)} />
                </div>
              </CardContent>
            </Card>
          );
        })}
        <Card className="flex items-center justify-center border-dashed p-6">
          <Button
            variant="outline"
            onClick={() => save({ formats: [...formats, { id: `f_${nanoid(6)}`, name: 'New format', structure: ['Hook', 'Tag + stakes', 'Story', 'Lesson'], lengthSec: [45, 60], platforms: ['instagram'], shotListTemplate: [], editingNotes: '' }] }, 'Added a format')}
          >
            <Plus /> Add format
          </Button>
        </Card>
      </div>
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
          {guide.referenceClips.length === 0 && <p className="text-sm text-muted-foreground">No reference clips yet. Add links to edits that show the style.</p>}
          <ul className="space-y-1 text-sm">
            {guide.referenceClips.map((c) => (
              <li key={c.id} className="flex items-center justify-between gap-2">
                <a href={c.url} target="_blank" rel="noreferrer" className="underline decoration-accent decoration-2 underline-offset-4 hover:text-accent">{c.title}</a>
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
