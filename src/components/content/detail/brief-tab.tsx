'use client';

import { Plus, X } from 'lucide-react';
import { useState } from 'react';
import type { Brief, ContentPiece, Experiment, Pillar } from '@/types';
import { expCode } from '@/lib/experiments';
import { repos } from '@/lib/data';
import { Button } from '@/components/ui/button';
import { Input, Label, Select, Textarea } from '@/components/ui/primitives';
import { cn } from '@/lib/utils/cn';

export function BriefTab({ piece, pillars, experiments }: { piece: ContentPiece; pillars: Pillar[]; experiments: Experiment[] }) {
  const [newPoint, setNewPoint] = useState('');
  const save = (brief: Partial<Brief>) => repos.content.update(piece.id, { brief: { ...piece.brief, ...brief } });
  const { brief } = piece;

  return (
    <div className="space-y-5">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor="goal">Goal</Label>
          <Textarea id="goal" defaultValue={brief.goal} onBlur={(e) => e.target.value !== brief.goal && save({ goal: e.target.value })} />
        </div>
        <div className="space-y-1">
          <Label htmlFor="audience">Audience</Label>
          <Textarea id="audience" defaultValue={brief.audience} onBlur={(e) => e.target.value !== brief.audience && save({ audience: e.target.value })} />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-[200px_minmax(0,1fr)]">
        <div className="space-y-1">
          <Label htmlFor="pillar">Pillar</Label>
          <Select id="pillar" value={piece.pillarId} onChange={(e) => repos.content.update(piece.id, { pillarId: e.target.value })}>
            {pillars.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </Select>
        </div>
        <div className="space-y-1">
          <Label htmlFor="experiment">Experiment (every piece belongs to one)</Label>
          <Select id="experiment" value={piece.experimentId ?? ''} onChange={(e) => repos.content.update(piece.id, { experimentId: e.target.value || undefined })}>
            <option value="">No experiment yet</option>
            {experiments.map((x) => <option key={x.id} value={x.id}>{expCode(x.number)} · {x.title}</option>)}
          </Select>
        </div>
      </div>

      <fieldset className="space-y-2">
        <legend className="text-xs font-medium text-muted-foreground">Hook options (pick one)</legend>
        {brief.hookOptions.map((hook, i) => (
          <label
            key={i}
            className={cn('flex cursor-pointer items-start gap-3 rounded-md border p-3 text-sm', brief.chosenHook === i && 'border-accent bg-accent/5')}
          >
            <input type="radio" name="hook" className="mt-1 accent-[hsl(var(--accent))]" checked={brief.chosenHook === i} onChange={() => save({ chosenHook: i })} />
            {hook}
          </label>
        ))}
      </fieldset>

      <div className="space-y-2">
        <p className="text-xs font-medium text-muted-foreground">Key points</p>
        <ul className="space-y-1">
          {brief.keyPoints.map((kp, i) => (
            <li key={i} className="flex items-center justify-between gap-2 rounded-md border px-3 py-2 text-sm">
              {kp}
              <Button variant="ghost" size="icon" aria-label={`Remove ${kp}`} onClick={() => save({ keyPoints: brief.keyPoints.filter((_, j) => j !== i) })}>
                <X />
              </Button>
            </li>
          ))}
        </ul>
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (!newPoint.trim()) return;
            save({ keyPoints: [...brief.keyPoints, newPoint.trim()] });
            setNewPoint('');
          }}
        >
          <Input aria-label="New key point" placeholder="Add a key point" value={newPoint} onChange={(e) => setNewPoint(e.target.value)} />
          <Button type="submit" variant="outline"><Plus /> Add</Button>
        </form>
      </div>
    </div>
  );
}
