'use client';

import { X } from 'lucide-react';
import { useMemo } from 'react';
import type { Stage } from '@/types';
import { useContentList, useFormats, useExperiments, usePillars } from '@/hooks/use-data';
import { useQueryParams } from '@/hooks/use-query-params';
import { isPlatform, PLATFORMS, STAGE_LABEL, STAGES } from '@/lib/constants';
import { AGENT_REGISTRY } from '@/lib/agents/registry';
import { Button } from '@/components/ui/button';
import { PageHeader, Select } from '@/components/ui/primitives';
import { Switch } from '@/components/ui/controls';
import { DataState, GridSkeleton } from '@/components/common/states';
import { PipelineBoard } from './pipeline-board';

export function PipelineView() {
  const content = useContentList();
  const pillars = usePillars();
  const experiments = useExperiments();
  const formats = useFormats();
  const { get, set } = useQueryParams();
  const stageParam = get('stage');
  const stageFilter = STAGES.some((s) => s.id === stageParam) ? (stageParam as Stage) : undefined;
  const swimlanes = get('lanes') === 'pillar';

  const items = useMemo(() => {
    const platform = get('platform');
    const owner = get('owner');
    return (content.data ?? []).filter(
      (c) =>
        c.stage !== 'archived' &&
        (!get('pillar') || c.pillarId === get('pillar')) &&
        (!isPlatform(platform) || c.versions.some((v) => v.platform === platform)) &&
        (!owner || (owner === 'aditya' ? c.owner.kind === 'human' : c.owner.kind === 'agent' && c.owner.agentId === owner)),
    );
  }, [content.data, get]);

  return (
    <div>
      <PageHeader title="Pipeline" description="Every content piece, from idea to live. Drag cards between stages." />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Select aria-label="Platform" className="w-40" value={get('platform') ?? ''} onChange={(e) => set({ platform: e.target.value })}>
          <option value="">All platforms</option>
          {PLATFORMS.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
        </Select>
        <Select aria-label="Pillar" className="w-48" value={get('pillar') ?? ''} onChange={(e) => set({ pillar: e.target.value })}>
          <option value="">All pillars</option>
          {pillars.data?.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </Select>
        <Select aria-label="Owner" className="w-44" value={get('owner') ?? ''} onChange={(e) => set({ owner: e.target.value })}>
          <option value="">All owners</option>
          <option value="aditya">Aditya</option>
          {AGENT_REGISTRY.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
        </Select>
        <label className="flex items-center gap-2 text-sm">
          <Switch checked={swimlanes} onCheckedChange={(v) => set({ lanes: v ? 'pillar' : undefined })} aria-label="Swimlanes by pillar" />
          Swimlanes by pillar
        </label>
        {stageFilter && (
          <Button variant="secondary" size="sm" onClick={() => set({ stage: undefined })}>
            Stage: {STAGE_LABEL[stageFilter]} <X />
          </Button>
        )}
      </div>
      <DataState query={content} skeleton={<GridSkeleton count={8} className="lg:grid-cols-4" />}>
        {() => (
          <PipelineBoard items={items} formats={formats.data ?? []} pillars={pillars.data ?? []} experiments={experiments.data ?? []} swimlanes={swimlanes} stageFilter={stageFilter} />
        )}
      </DataState>
    </div>
  );
}
