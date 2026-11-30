'use client';

import type { BrandBrain } from '@/types';
import { RichText } from '@/components/common/rich-text';
import { ExperimentTag } from '@/components/common/experiment-tag';
import { Logo, Underline } from '@/components/layout/logo';
import { ListEditor } from './list-editor';
import { Section } from './identity-tabs';
import type { SaveBrand } from './brand-brain';

type TabProps = { brand: BrandBrain; save: SaveBrand };

const ROLES = ['Primary · ~60% · backgrounds, thumbnails, text on Bone', 'Secondary · ~30% · text on Ink, cards, carousel slides', 'Signature · ~10% · one word, a tag, an underline'];

export function VisualTab({ brand, save }: TabProps) {
  const vis = brand.visual;
  const setVisual = (patch: Partial<BrandBrain['visual']>, note: string) => save({ visual: { ...vis, ...patch } }, note);
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Section title="Three colours, everywhere">
        <ul className="space-y-3">
          {vis.palette.map((c, i) => (
            <li key={c.name} className="flex items-center gap-3">
              {/* Brand palette values are data, shown as swatches. */}
              <span className="size-10 shrink-0 rounded-md border" style={{ backgroundColor: c.hex }} aria-hidden />
              <div className="min-w-0">
                <p className="text-sm font-medium">
                  {c.name} <span className="font-mono text-xs text-muted-foreground">{c.hex}</span>
                </p>
                <p className="text-xs text-muted-foreground">{ROLES[i] ?? ''}</p>
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-muted-foreground">The app theme uses the same three colours (src/styles/tokens.css).</p>
      </Section>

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

      <Section title="Colour rules">
        <RichText key={`cr-${brand.version}`} label="Colour rules" value={vis.colorRules} onSave={(colorRules) => setVisual({ colorRules }, 'Edited colour rules')} />
      </Section>

      <Section title="Typography">
        <div className="mb-4 space-y-2 rounded-md border p-3">
          <p className="text-lg font-bold">Space Grotesk · headlines and captions</p>
          <p className="font-serif text-lg italic">Instrument Serif · turns out I was wrong</p>
          <p className="font-mono text-sm">JetBrains Mono · ₹42,000 · day 9 · 11 retailers</p>
        </div>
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
