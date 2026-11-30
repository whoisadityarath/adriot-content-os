'use client';

import { Plus, Trash2 } from 'lucide-react';
import { nanoid } from 'nanoid';
import type { BrandBrain, Pillar } from '@/types';
import { Button } from '@/components/ui/button';
import type { ReactNode } from 'react';
import { Card, CardContent, CardHeader, CardTitle, Input } from '@/components/ui/primitives';
import { Slider } from '@/components/ui/controls';
import { RichText } from '@/components/common/rich-text';
import { ListEditor } from './list-editor';
import type { SaveBrand } from './brand-brain';

type TabProps = { brand: BrandBrain; save: SaveBrand };

export function Section({ title, children }: { title: string; children: ReactNode }) {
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
      <Section title="Never do (the piece does not go out)">
        <ListEditor label="Topics to avoid" items={id.avoid} onChange={(avoid) => setIdentity({ avoid }, 'Edited topics to avoid')} />
      </Section>
      <div className="lg:col-span-2">
        <Section title="The Log (content system)">
          <RichText key={`cs-${brand.version}`} label="Content system" value={id.contentSystem} onSave={(contentSystem) => setIdentity({ contentSystem }, 'Edited the Log')} />
        </Section>
      </div>
      <div className="lg:col-span-2">
        <Section title="Content pillars (told apart by tag word, never by colour)">
          <ul className="space-y-2">
            {id.pillars.map((p, i) => (
              <li key={`${p.id}-${brand.version}`} className="grid items-center gap-2 rounded-md border p-2 md:grid-cols-[160px_1fr_auto]">
                <Input aria-label="Pillar tag word" className="font-mono uppercase" defaultValue={p.name} onBlur={(e) => e.target.value.toUpperCase() !== p.name && setPillar(i, { name: e.target.value.toUpperCase() })} />
                <Input aria-label="Pillar description" defaultValue={p.description} onBlur={(e) => e.target.value !== p.description && setPillar(i, { description: e.target.value })} />
                <div className="flex gap-1">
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
            onClick={() => setIdentity({ pillars: [...id.pillars, { id: `p_${nanoid(6)}`, name: 'NEW', description: '' }] }, 'Added a pillar')}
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
