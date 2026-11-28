'use client';

import { Plus, Trash2, Upload } from 'lucide-react';
import { nanoid } from 'nanoid';
import type { BrandBrain, Pillar } from '@/types';
import { tokenColor } from '@/lib/utils/cn';
import { Button } from '@/components/ui/button';
import type { ReactNode } from 'react';
import { Card, CardContent, CardHeader, CardTitle, Input, Select } from '@/components/ui/primitives';
import { Slider } from '@/components/ui/controls';
import { RichText } from '@/components/common/rich-text';
import { ListEditor } from './list-editor';
import type { SaveBrand } from './brand-brain';

type TabProps = { brand: BrandBrain; save: SaveBrand };
const PILLAR_TOKENS = ['pillar-1', 'pillar-2', 'pillar-3', 'pillar-4', 'pillar-5', 'pillar-6'];

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card>
      <CardHeader><CardTitle>{title}</CardTitle></CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

export function IdentityTab({ brand, save }: TabProps) {
  const id = brand.identity;
  const setIdentity = (patch: Partial<BrandBrain['identity']>, note: string) => save({ identity: { ...id, ...patch } }, note);
  const setPillar = (i: number, patch: Partial<Pillar>) =>
    setIdentity({ pillars: id.pillars.map((p, j) => (j === i ? { ...p, ...patch } : p)) }, 'Edited a content pillar');

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Section title="Mission">
        <RichText key={`m-${brand.version}`} label="Mission" value={id.mission} onSave={(html) => setIdentity({ mission: html }, 'Edited mission')} />
      </Section>
      <Section title="Positioning statement">
        <RichText key={`p-${brand.version}`} label="Positioning" value={id.positioning} onSave={(html) => setIdentity({ positioning: html }, 'Edited positioning')} />
      </Section>
      <Section title="Audience (ICP)">
        <RichText key={`a-${brand.version}`} label="Audience" value={id.audience} onSave={(html) => setIdentity({ audience: html }, 'Edited audience')} />
      </Section>
      <Section title="Topics to avoid">
        <ListEditor label="Topics to avoid" items={id.avoid} onChange={(avoid) => setIdentity({ avoid }, 'Edited topics to avoid')} />
      </Section>
      <div className="lg:col-span-2">
        <Section title="Content pillars">
          <ul className="space-y-2">
            {id.pillars.map((p, i) => (
              <li key={`${p.id}-${brand.version}`} className="grid items-center gap-2 rounded-md border p-2 md:grid-cols-[auto_200px_1fr_auto]">
                <span className="size-4 rounded-full" style={{ backgroundColor: tokenColor(p.color) }} aria-hidden />
                <Input aria-label="Pillar name" defaultValue={p.name} onBlur={(e) => e.target.value !== p.name && setPillar(i, { name: e.target.value })} />
                <Input aria-label="Pillar description" defaultValue={p.description} onBlur={(e) => e.target.value !== p.description && setPillar(i, { description: e.target.value })} />
                <div className="flex gap-1">
                  <Select aria-label="Pillar colour" className="w-28" value={p.color} onChange={(e) => setPillar(i, { color: e.target.value })}>
                    {PILLAR_TOKENS.map((t, n) => <option key={t} value={t}>Colour {n + 1}</option>)}
                  </Select>
                  <Button variant="ghost" size="icon" aria-label={`Remove ${p.name}`} onClick={() => setIdentity({ pillars: id.pillars.filter((_, j) => j !== i) }, 'Removed a pillar')}>
                    <Trash2 />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
          <Button
            variant="outline"
            size="sm"
            className="mt-3"
            disabled={id.pillars.length >= 6}
            onClick={() => setIdentity({ pillars: [...id.pillars, { id: `p_${nanoid(6)}`, name: 'New pillar', color: PILLAR_TOKENS[id.pillars.length % 6], description: '' }] }, 'Added a pillar')}
          >
            <Plus /> Add pillar
          </Button>
        </Section>
      </div>
    </div>
  );
}

export function VoiceTab({ brand, save }: TabProps) {
  const v = brand.voice;
  const setVoice = (patch: Partial<BrandBrain['voice']>, note: string) => save({ voice: { ...v, ...patch } }, note);
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Section title="Tone">
        <div className="space-y-5">
          {v.sliders.map((s, i) => (
            <div key={`${s.id}-${brand.version}`}>
              <div className="mb-1.5 flex justify-between text-xs text-muted-foreground">
                <span>{s.left}</span>
                <span>{s.right}</span>
              </div>
              <Slider
                aria-label={`${s.left} to ${s.right}`}
                defaultValue={[s.value]}
                max={100}
                step={5}
                onValueCommit={([value]) => setVoice({ sliders: v.sliders.map((x, j) => (j === i ? { ...x, value } : x)) }, `Tone: ${s.left}/${s.right}`)}
              />
            </div>
          ))}
        </div>
      </Section>
      <Section title="Example posts in the voice">
        <RichText key={`ex-${brand.version}`} label="Example posts" value={v.examples} onSave={(examples) => setVoice({ examples }, 'Edited voice examples')} />
      </Section>
      <Section title="Do say">
        <ListEditor label="Do phrases" items={v.dos} onChange={(dos) => setVoice({ dos }, 'Edited do list')} />
      </Section>
      <Section title="Don’t say">
        <ListEditor label="Don't phrases" items={v.donts} onChange={(donts) => setVoice({ donts }, 'Edited don’t list')} />
      </Section>
    </div>
  );
}

export function VisualTab({ brand, save }: TabProps) {
  const vis = brand.visual;
  const setVisual = (patch: Partial<BrandBrain['visual']>, note: string) => save({ visual: { ...vis, ...patch } }, note);
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Section title="Colour palette (placeholder)">
        <ul className="space-y-2">
          {vis.palette.map((c, i) => (
            <li key={`${c.name}-${brand.version}`} className="flex items-center gap-2">
              {/* Brand palette values are data, shown as swatches. */}
              <span className="size-8 shrink-0 rounded-md border" style={{ backgroundColor: c.hex }} aria-hidden />
              <Input aria-label="Colour name" defaultValue={c.name} className="w-32" onBlur={(e) => e.target.value !== c.name && setVisual({ palette: vis.palette.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)) }, 'Edited palette')} />
              <Input aria-label="Hex value" defaultValue={c.hex} className="w-28 font-mono" onBlur={(e) => e.target.value !== c.hex && setVisual({ palette: vis.palette.map((x, j) => (j === i ? { ...x, hex: e.target.value } : x)) }, 'Edited palette')} />
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-muted-foreground">The app theme itself lives in src/styles/tokens.css.</p>
      </Section>
      <Section title="Fonts">
        <ListEditor label="Fonts" items={vis.fonts} onChange={(fonts) => setVisual({ fonts }, 'Edited fonts')} />
      </Section>
      <Section title="Logo">
        <div className="flex flex-col items-center justify-center gap-2 rounded-md border border-dashed p-6 text-center text-sm text-muted-foreground">
          <Upload className="size-5" aria-hidden />
          Logo uploads arrive with final branding.
          <span className="text-xs">{vis.logoNotes}</span>
        </div>
      </Section>
      <Section title="Thumbnail rules">
        <RichText key={`t-${brand.version}`} label="Thumbnail rules" value={vis.thumbnailRules} onSave={(thumbnailRules) => setVisual({ thumbnailRules }, 'Edited thumbnail rules')} />
      </Section>
      <div className="lg:col-span-2">
        <Section title="Caption style">
          <RichText key={`c-${brand.version}`} label="Caption style" value={vis.captionStyle} onSave={(captionStyle) => setVisual({ captionStyle }, 'Edited caption style')} />
        </Section>
      </div>
    </div>
  );
}
