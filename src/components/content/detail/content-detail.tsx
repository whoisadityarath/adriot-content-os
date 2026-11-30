'use client';

import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { useContent, useExperiments, usePillars } from '@/hooks/use-data';
import { ExperimentTag } from '@/components/common/experiment-tag';
import { Card } from '@/components/ui/primitives';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/controls';
import { HealthPill, OwnerAvatar, PillarTag, StagePill } from '@/components/common/badges';
import { DataState, EmptyState, GridSkeleton } from '@/components/common/states';
import { ActionsBar } from './actions-bar';
import { BriefTab } from './brief-tab';
import { AssetsTab, PerformanceTab, QATab } from './other-tabs';
import { ScriptTab } from './script-tab';
import { SidePanel } from './side-panel';
import { StageStepper } from './stage-stepper';
import { VersionsTab } from './versions-tab';

export function ContentDetail({ id }: { id: string }) {
  const content = useContent(id);
  const pillars = usePillars();
  const experiments = useExperiments();

  return (
    <DataState query={content} skeleton={<GridSkeleton count={3} />}>
      {(piece) =>
        !piece ? (
          <EmptyState title="Content not found" description="It may have been removed." action={<Link href="/pipeline" className="text-sm underline decoration-accent decoration-2 underline-offset-4 hover:text-accent">Back to Pipeline</Link>} />
        ) : (
          <div>
            <Link href="/pipeline" className="mb-3 inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
              <ArrowLeft className="size-3" /> Pipeline
            </Link>
            <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
              <div>
                <ExperimentTag className="mb-2" experiment={experiments.data?.find((x) => x.id === piece.experimentId)} pillar={pillars.data?.find((p) => p.id === piece.pillarId)} />
                <h1 className="text-xl font-semibold tracking-tight">{piece.title}</h1>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <StagePill stage={piece.stage} />
                  <HealthPill health={piece.health} />
                  <PillarTag pillar={pillars.data?.find((p) => p.id === piece.pillarId)} />
                  <OwnerAvatar owner={piece.owner} showName />
                </div>
              </div>
              <ActionsBar piece={piece} />
            </div>

            <div className="grid gap-4 lg:grid-cols-[190px_minmax(0,1fr)] xl:grid-cols-[190px_minmax(0,1fr)_300px]">
              <Card className="p-2 lg:self-start">
                <StageStepper piece={piece} />
              </Card>
              <Card className="min-w-0 p-4">
                <Tabs defaultValue="brief">
                  <TabsList className="mb-4">
                    <TabsTrigger value="brief">Brief</TabsTrigger>
                    <TabsTrigger value="script">Script</TabsTrigger>
                    <TabsTrigger value="assets">Assets ({piece.assetIds.length})</TabsTrigger>
                    <TabsTrigger value="versions">Platform versions</TabsTrigger>
                    <TabsTrigger value="qa">Brand QA</TabsTrigger>
                    <TabsTrigger value="performance" disabled={piece.stage !== 'live'}>Performance</TabsTrigger>
                  </TabsList>
                  <TabsContent value="brief"><BriefTab piece={piece} pillars={pillars.data ?? []} experiments={experiments.data ?? []} /></TabsContent>
                  <TabsContent value="script"><ScriptTab piece={piece} /></TabsContent>
                  <TabsContent value="assets"><AssetsTab piece={piece} /></TabsContent>
                  <TabsContent value="versions"><VersionsTab piece={piece} /></TabsContent>
                  <TabsContent value="qa"><QATab piece={piece} /></TabsContent>
                  <TabsContent value="performance"><PerformanceTab piece={piece} /></TabsContent>
                </Tabs>
              </Card>
              <Card className="p-4 lg:col-span-2 xl:col-span-1 xl:self-start">
                <SidePanel piece={piece} />
              </Card>
            </div>
          </div>
        )
      }
    </DataState>
  );
}
