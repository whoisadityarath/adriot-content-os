'use client';

import { Plus, Trash2 } from 'lucide-react';
import type { BrandBrain } from '@/types';
import { useActiveWorkspace } from '@/hooks/use-data';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/primitives';
import { RichText } from '@/components/common/rich-text';
import { ExperimentTag } from '@/components/common/experiment-tag';
import { Logo, Underline } from '@/components/layout/logo';
import { ListEditor } from './list-editor';
import { Section } from './identity-tabs';
import type { SaveBrand } from './brand-brain';

type TabProps = { brand: BrandBrain; save: SaveBrand };

export function VisualTab({ brand, save }: TabProps) {
  const vis = brand.visual;
  const setVisual = (patch: Partial<BrandBrain['visual']>, note: string) => save({ visual: { ...vis, ...patch } }, note);
  const demo = useActiveWorkspace().data?.kind === 'demo';
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Section title="Colour palette">
        <PaletteEditor brand={brand} save={save} />
      </Section>

      {demo ? (
        <Section title="Signature elements (instead of a logo)">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-6 rounded-md border bg-background p-4">
              <Logo className="text-2xl" />
              <ExperimentTag experiment={{ number: 27, status: 'running' }} pillar={{ name: 'GROUND' }} />
            </div>
            <p className="text-2xl font-bold uppercase leading-tight tracking-tight">
              I ran 7 businesses at 23 <span className="font-serif text-2xl font-normal normal-case italic">and almost <Underline>quit.</Underline></span>
            </p>
            <p className="text-xs text-muted-foreground">{vis.logoNotes}</p>
          </div>
        </Section>
      ) : (
        <Section title="Logo and signature elements">
          <RichText key={`l-${brand.version}`} label="Logo notes" value={vis.logoNotes ? `<p>${vis.logoNotes}</p>` : '<p>Not written yet. Logo files, where the name appears, recurring visual marks.</p>'} onSave={(html) => setVisual({ logoNotes: html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim() }, 'Edited logo notes')} />
        </Section>
      )}

      <Section title="Colour rules">
        <RichText key={`cr-${brand.version}`} label="Colour rules" value={vis.colorRules} onSave={(colorRules) => setVisual({ colorRules }, 'Edited colour rules')} />
      </Section>

      <Section title="Typography">
        {demo && (
          <div className="mb-4 space-y-2 rounded-md border p-3">
            <p className="text-lg font-bold">Space Grotesk · headlines and captions</p>
            <p className="font-serif text-lg italic">Instrument Serif · turns out I was wrong</p>
            <p className="font-mono text-sm">JetBrains Mono · ₹42,000 · day 9 · 11 retailers</p>
          </div>
        )}
        <ListEditor label="Fonts" items={vis.fonts} onChange={(fonts) => setVisual({ fonts }, 'Edited fonts')} />
      </Section>

      <Section title="Type rules">
        <RichText key={`tr-${brand.version}`} label="Type rules" value={vis.typeRules} onSave={(typeRules) => setVisual({ typeRules }, 'Edited type rules')} />
      </Section>

      <Section title="Thumbnails, covers and carousels">
        <RichText key={`t-${brand.version}`} label="Thumbnail rules" value={vis.thumbnailRules} onSave={(thumbnailRules) => setVisual({ thumbnailRules }, 'Edited thumbnail rules')} />
      </Section>

      <div className="lg:col-span-2">
        <Section title="Captions">
          <RichText key={`c-${brand.version}`} label="Caption style" value={vis.captionStyle} onSave={(captionStyle) => setVisual({ captionStyle }, 'Edited caption style')} />
        </Section>
      </div>
    </div>
  );
}

const HEX = /^#[0-9a-f]{6}$/i;

function PaletteEditor({ brand, save }: TabProps) {
  const vis = brand.visual;
  const setPalette = (palette: BrandBrain['visual']['palette'], note: string) => save({ visual: { ...vis, palette } }, note);
  const edit = (i: number, patch: Partial<BrandBrain['visual']['palette'][number]>) =>
    setPalette(vis.palette.map((c, j) => (j === i ? { ...c, ...patch } : c)), 'Edited palette');
  return (
    <div>
      {vis.palette.length === 0 && <p className="mb-3 text-sm text-muted-foreground">No colours yet. Add the brand colours and what each one is for.</p>}
      <ul className="space-y-3">
        {vis.palette.map((c, i) => (
          <li key={`${i}-${brand.version}`} className="flex items-start gap-3">
            {/* Brand palette values are data, shown as swatches. */}
            <span className="mt-0.5 size-10 shrink-0 rounded-md border" style={{ backgroundColor: HEX.test(c.hex) ? c.hex : 'transparent' }} aria-hidden />
            <div className="grid min-w-0 flex-1 gap-1.5 sm:grid-cols-[1fr_110px]">
              <Input aria-label="Colour name" defaultValue={c.name} onBlur={(e) => e.target.value !== c.name && edit(i, { name: e.target.value })} />
              <Input
                aria-label="Hex value"
                className="font-mono"
                defaultValue={c.hex}
                onBlur={(e) => {
                  const v = e.target.value.trim();
                  if (v !== c.hex && HEX.test(v)) edit(i, { hex: v.toUpperCase() });
                }}
              />
              <Input aria-label="What it is for" className="sm:col-span-2" placeholder="What it is for" defaultValue={c.role ?? ''} onBlur={(e) => e.target.value !== (c.role ?? '') && edit(i, { role: e.target.value })} />
            </div>
            <Button variant="ghost" size="icon" aria-label={`Remove ${c.name}`} onClick={() => setPalette(vis.palette.filter((_, j) => j !== i), 'Removed a colour')}>
              <Trash2 />
            </Button>
          </li>
        ))}
      </ul>
      <Button variant="outline" size="sm" className="mt-3" onClick={() => setPalette([...vis.palette, { name: 'New colour', hex: '#888888', role: '' }], 'Added a colour')}>
        <Plus /> Add colour
      </Button>
    </div>
  );
}
