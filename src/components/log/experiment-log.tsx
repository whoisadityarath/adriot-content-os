'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import type { ExperimentStatus } from '@/types';
import { repos } from '@/lib/data';
import { useContentList, useExperiments, usePillars } from '@/hooks/use-data';
import { useQueryParams } from '@/hooks/use-query-params';
import { EXPERIMENT_STATUSES, expCode, formatRupees } from '@/lib/experiments';
import { Button } from '@/components/ui/button';
import { Input, Label, PageHeader, Select, Textarea } from '@/components/ui/primitives';
import { Dialog, DialogContent } from '@/components/ui/overlays';
import { DataState, EmptyState, GridSkeleton } from '@/components/common/states';
import { ExperimentCard } from './experiment-card';

const schema = z.object({
  title: z.string().trim().min(3, 'Name the experiment (3+ characters).').max(100),
  pillarId: z.string().min(1, 'Pick a pillar.'),
  bet: z.string().trim().min(10, 'Write the bet: goal, rules, stakes, clock.').max(400),
  clockDays: z.string().regex(/^\d*$/, 'Days as a whole number.').optional(),
});
type FormValues = z.infer<typeof schema>;

function NewExperimentDialog({ open, onOpenChange, nextNumber }: { open: boolean; onOpenChange: (v: boolean) => void; nextNumber: number }) {
  const pillars = usePillars();
  const form = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { title: '', pillarId: '', bet: '', clockDays: '30' } });
  const errors = form.formState.errors;
  const onSubmit = form.handleSubmit(async (v) => {
    const exp = await repos.experiments.create({ title: v.title, pillarId: v.pillarId, bet: v.bet, clockDays: v.clockDays ? Number(v.clockDays) : undefined });
    toast.success(`${expCode(exp.number)} is running`);
    form.reset();
    onOpenChange(false);
  });
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title={`Start ${expCode(nextNumber)}`} description="No change, no stakes, no number = not ready yet.">
        <form onSubmit={onSubmit} className="space-y-3">
          <div className="space-y-1">
            <Label htmlFor="exp-title">Experiment</Label>
            <Input id="exp-title" autoFocus placeholder="Give AI agents my agency for 30 days" {...form.register('title')} aria-invalid={!!errors.title} />
            {errors.title && <p className="text-xs text-danger">{errors.title.message}</p>}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label htmlFor="exp-pillar">Pillar</Label>
              <Select id="exp-pillar" {...form.register('pillarId')} aria-invalid={!!errors.pillarId}>
                <option value="">Pick one</option>
                {pillars.data?.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </Select>
              {errors.pillarId && <p className="text-xs text-danger">{errors.pillarId.message}</p>}
            </div>
            <div className="space-y-1">
              <Label htmlFor="exp-clock">Clock (days)</Label>
              <Input id="exp-clock" inputMode="numeric" className="font-mono" {...form.register('clockDays')} aria-invalid={!!errors.clockDays} />
              {errors.clockDays && <p className="text-xs text-danger">{errors.clockDays.message}</p>}
            </div>
          </div>
          <div className="space-y-1">
            <Label htmlFor="exp-bet">The bet</Label>
            <Textarea id="exp-bet" placeholder="Goal, rules, budget in ₹, deadline." {...form.register('bet')} aria-invalid={!!errors.bet} />
            {errors.bet && <p className="text-xs text-danger">{errors.bet.message}</p>}
          </div>
          <div className="flex justify-end">
            <Button type="submit" disabled={form.formState.isSubmitting}>Start experiment</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function ExperimentLog() {
  const experiments = useExperiments();
  const pillars = usePillars();
  const content = useContentList();
  const { get, set } = useQueryParams();
  const [open, setOpen] = useState(false);
  const status = get('status') as ExperimentStatus | undefined;
  const pillar = get('pillar');

  const all = experiments.data ?? [];
  const nextNumber = Math.max(0, ...all.map((e) => e.number)) + 1;
  const running = all.filter((e) => e.status === 'running');
  const spent = all.reduce((s, e) => s + e.scoreboard.spent, 0);
  const earned = all.reduce((s, e) => s + e.scoreboard.earned, 0);

  return (
    <div>
      <PageHeader
        title="The Log"
        description="Every piece of content is a numbered experiment with a status. People follow to see how they end."
        actions={<Button size="sm" onClick={() => setOpen(true)}><Plus /> New experiment</Button>}
      />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Select aria-label="Status" className="w-40 font-mono text-xs" value={status ?? ''} onChange={(e) => set({ status: e.target.value })}>
          <option value="">All statuses</option>
          {EXPERIMENT_STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
        </Select>
        <Select aria-label="Pillar" className="w-36 font-mono text-xs" value={pillar ?? ''} onChange={(e) => set({ pillar: e.target.value })}>
          <option value="">All pillars</option>
          {pillars.data?.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </Select>
        {experiments.data && (
          <p className="ml-auto font-mono text-xs text-muted-foreground">
            {all.length} experiments · {running.length} running · {formatRupees(spent)} spent · {formatRupees(earned)} earned
          </p>
        )}
      </div>
      <DataState query={experiments} skeleton={<GridSkeleton count={6} />}>
        {(list) => {
          const shown = list.filter((e) => (!status || e.status === status) && (!pillar || e.pillarId === pillar));
          return shown.length === 0 ? (
            <EmptyState title="No experiments match" description="Change the filters or start a new experiment." />
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {shown.map((e) => (
                <ExperimentCard
                  key={`${e.id}-${e.status}`}
                  exp={e}
                  pillar={pillars.data?.find((p) => p.id === e.pillarId)}
                  pieces={(content.data ?? []).filter((c) => c.experimentId === e.id)}
                />
              ))}
            </div>
          );
        }}
      </DataState>
      <NewExperimentDialog open={open} onOpenChange={setOpen} nextNumber={nextNumber} />
    </div>
  );
}
