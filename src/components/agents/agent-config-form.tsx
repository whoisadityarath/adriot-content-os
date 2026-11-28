'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import type { Agent } from '@/types';
import { repos } from '@/lib/data';
import { MODEL_OPTIONS, SCHEDULE_PRESETS } from '@/lib/agents/registry';
import { Button } from '@/components/ui/button';
import { Input, Label, Select, Textarea } from '@/components/ui/primitives';
import { Switch } from '@/components/ui/controls';

const schema = z.object({
  enabled: z.boolean(),
  schedule: z.string().min(1),
  model: z.string().min(1),
  temperature: z.number().min(0).max(1),
  promptTemplate: z.string().min(10, 'The prompt template looks too short.'),
});
type Values = z.infer<typeof schema>;

export function AgentConfigForm({ agent }: { agent: Agent }) {
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { enabled: agent.enabled, schedule: agent.schedule, model: agent.model, temperature: agent.temperature, promptTemplate: agent.promptTemplate },
  });
  const { errors } = form.formState;

  const onSubmit = form.handleSubmit(async (values) => {
    await repos.agents.update(agent.id, values);
    form.reset(values);
    toast.success('Agent settings saved');
  });

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <label className="flex items-center gap-3 text-sm">
        <Controller control={form.control} name="enabled" render={({ field }) => <Switch checked={field.value} onCheckedChange={field.onChange} aria-label="Enabled" />} />
        Enabled
      </label>
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="space-y-1">
          <Label htmlFor="schedule">Schedule</Label>
          <Select id="schedule" {...form.register('schedule')}>
            {SCHEDULE_PRESETS.map((s) => <option key={s}>{s}</option>)}
          </Select>
        </div>
        <div className="space-y-1">
          <Label htmlFor="model">Model</Label>
          <Select id="model" {...form.register('model')}>
            {MODEL_OPTIONS.map((m) => <option key={m}>{m}</option>)}
          </Select>
        </div>
        <div className="space-y-1">
          <Label htmlFor="temperature">Temperature (0–1)</Label>
          <Input id="temperature" type="number" step={0.1} min={0} max={1} {...form.register('temperature', { valueAsNumber: true })} />
          {errors.temperature && <p className="text-xs text-danger">Use a number from 0 to 1.</p>}
        </div>
      </div>
      <div className="space-y-1">
        <Label htmlFor="prompt">Prompt template</Label>
        <Textarea id="prompt" className="min-h-40 font-mono text-xs" {...form.register('promptTemplate')} />
        {errors.promptTemplate && <p className="text-xs text-danger">{errors.promptTemplate.message}</p>}
      </div>
      <Button type="submit" disabled={!form.formState.isDirty || form.formState.isSubmitting}>Save settings</Button>
    </form>
  );
}
