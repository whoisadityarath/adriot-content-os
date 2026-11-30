'use client';

import { History } from 'lucide-react';
import { toast } from 'sonner';
import type { BrandBrain as Brand } from '@/types';
import { repos } from '@/lib/data';
import { useBrand, useBrandHistory } from '@/hooks/use-data';
import { formatDate, formatRelative } from '@/lib/utils/format';
import { Button } from '@/components/ui/button';
import { Badge, Card, PageHeader } from '@/components/ui/primitives';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/overlays';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/controls';
import { DataState, GridSkeleton } from '@/components/common/states';
import { IdentityTab, VoiceTab } from './identity-tabs';
import { PlaybookTab } from './playbook-tab';
import { VisualTab } from './visual-tab';
import { EditingGuideTab, FormatsTab, InspirationTab } from './library-tabs';

export type SaveBrand = (patch: Partial<Omit<Brand, 'version' | 'updatedAt'>>, note: string) => Promise<void>;

function VersionLabel({ brand }: { brand: Brand }) {
  const history = useBrandHistory();
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm">
          <History /> {brand.version} · edited {formatRelative(brand.updatedAt)}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end">
        <p className="mb-2 text-sm font-medium">Version history</p>
        <ul className="max-h-64 space-y-2 overflow-y-auto">
          {history.data?.map((h) => (
            <li key={`${h.version}-${h.updatedAt}`} className="text-sm">
              <span className="font-medium">{h.version}</span> <span className="text-muted-foreground">{h.note}</span>
              <span className="block text-xs text-muted-foreground">{formatDate(h.updatedAt, 'datetime')}</span>
            </li>
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  );
}

export function BrandBrain() {
  const brand = useBrand();
  const save: SaveBrand = async (patch, note) => {
    const b = await repos.brand.update(patch, note);
    toast.success(`Saved · ${b.version}`);
  };

  return (
    <DataState query={brand} skeleton={<GridSkeleton count={4} />}>
      {(b) => (
        <div>
          <PageHeader
            title="Brand Brain"
            description="The single source of truth every agent reads. From the Adriot Brand Guidelines. Click any text to edit."
            actions={<VersionLabel brand={b} />}
          />
          {b.placeholder && (
            <Card className="mb-4 border-warning/40 bg-warning/5 p-3 text-sm">
              <Badge tone="warning">PLACEHOLDER — to be replaced</Badge>{' '}
              This is example content. Aditya will replace it with the final brand guidelines.
            </Card>
          )}
          <Tabs defaultValue="identity">
            <TabsList className="mb-4 flex-wrap">
              <TabsTrigger value="identity">Identity</TabsTrigger>
              <TabsTrigger value="voice">Voice</TabsTrigger>
              <TabsTrigger value="visual">Visual identity</TabsTrigger>
              <TabsTrigger value="playbook">Playbook</TabsTrigger>
              <TabsTrigger value="formats">Formats</TabsTrigger>
              <TabsTrigger value="editing">Editing style</TabsTrigger>
              <TabsTrigger value="inspiration">Creators to study</TabsTrigger>
            </TabsList>
            <TabsContent value="identity"><IdentityTab brand={b} save={save} /></TabsContent>
            <TabsContent value="voice"><VoiceTab brand={b} save={save} /></TabsContent>
            <TabsContent value="visual"><VisualTab brand={b} save={save} /></TabsContent>
            <TabsContent value="inspiration"><InspirationTab brand={b} save={save} /></TabsContent>
            <TabsContent value="playbook"><PlaybookTab brand={b} save={save} /></TabsContent>
            <TabsContent value="formats"><FormatsTab brand={b} save={save} /></TabsContent>
            <TabsContent value="editing"><EditingGuideTab brand={b} save={save} /></TabsContent>
          </Tabs>
        </div>
      )}
    </DataState>
  );
}
