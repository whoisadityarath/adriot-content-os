'use client';

import Link from 'next/link';
import { Check, MessageSquareWarning } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { repos } from '@/lib/data';
import { useContentList, useExperiments, usePillars } from '@/hooks/use-data';
import { ExperimentTag } from '@/components/common/experiment-tag';
import { platformMeta } from '@/lib/constants';
import { formatRelative } from '@/lib/utils/format';
import { cn } from '@/lib/utils/cn';
import { Button } from '@/components/ui/button';
import { Card, PageHeader } from '@/components/ui/primitives';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/controls';
import { OwnerAvatar, ownerName, ScoreBadge } from '@/components/common/badges';
import { DataState, EmptyState, ListSkeleton } from '@/components/common/states';
import { PlatformPreview } from './platform-preview';
import { QAChecklist } from './qa-checklist';
import { RequestChangesDialog } from './detail/actions-bar';

export function ApprovalQueue() {
  const content = useContentList();
  const experiments = useExperiments();
  const pillars = usePillars();
  const queue = useMemo(() => (content.data ?? []).filter((c) => c.stage === 'awaiting_approval' && !c.approvedAt), [content.data]);
  const [index, setIndex] = useState(0);
  const [checked, setChecked] = useState<string[]>([]);
  const [changesOpen, setChangesOpen] = useState(false);
  const safeIndex = Math.min(index, Math.max(0, queue.length - 1));
  const current = queue[safeIndex];

  const approve = async (ids: string[]) => {
    await Promise.all(ids.map((id) => repos.content.approve(id)));
    setChecked((c) => c.filter((id) => !ids.includes(id)));
    toast.success(ids.length > 1 ? `Approved ${ids.length} pieces` : 'Approved');
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (changesOpen || e.metaKey || e.ctrlKey || t.closest('input, textarea, select, [contenteditable="true"]')) return;
      const key = e.key.toLowerCase();
      if (key === 'j') setIndex((i) => Math.min(i + 1, queue.length - 1));
      else if (key === 'k') setIndex((i) => Math.max(i - 1, 0));
      else if (key === 'a' && current) void approve([current.id]);
      else if (key === 'r' && current) setChangesOpen(true);
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <div>
      <PageHeader
        title="Approvals"
        description="Nothing goes out without you. Run the Adriot test first. Keys: A approve · R request changes · J/K next/previous."
        actions={
          checked.length > 0 && (
            <Button size="sm" onClick={() => approve(checked)}>
              <Check /> Approve {checked.length} selected
            </Button>
          )
        }
      />
      <DataState query={content} skeleton={<ListSkeleton />}>
        {() =>
          queue.length === 0 ? (
            <EmptyState title="Nothing waiting for approval" description="Drafts appear here after Brand QA." />
          ) : (
            <div className="grid gap-4 lg:grid-cols-[320px_minmax(0,1fr)]">
              <Card className="p-2">
                <ul aria-label="Approval queue" className="space-y-1">
                  {queue.map((c, i) => (
                    <li key={c.id} className={cn('flex items-start gap-2 rounded-md p-2', i === safeIndex && 'bg-muted')}>
                      <input
                        type="checkbox"
                        className="mt-1"
                        aria-label={`Select ${c.title}`}
                        checked={checked.includes(c.id)}
                        onChange={(e) => setChecked((s) => (e.target.checked ? [...s, c.id] : s.filter((x) => x !== c.id)))}
                      />
                      <button type="button" className="flex-1 text-left" onClick={() => setIndex(i)} aria-current={i === safeIndex}>
                        <p className="text-sm font-medium">{c.title}</p>
                        <p className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                          {c.qa && <ScoreBadge score={c.qa.score} />} {c.versions.length} version{c.versions.length === 1 ? '' : 's'} ·{formatRelative(c.updatedAt)}
                        </p>
                      </button>
                    </li>
                  ))}
                </ul>
              </Card>

              {current && (
                <Card className="min-w-0 p-4">
                  <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <ExperimentTag className="mb-1.5" experiment={experiments.data?.find((x) => x.id === current.experimentId)} pillar={pillars.data?.find((p) => p.id === current.pillarId)} />
                      <Link href={`/content/${current.id}`} className="text-lg font-semibold hover:underline">{current.title}</Link>
                      <p className="text-xs text-muted-foreground">{safeIndex + 1} of {queue.length}</p>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" onClick={() => approve([current.id])}><Check /> Approve <kbd className="text-[10px] opacity-70">A</kbd></Button>
                      <Button size="sm" variant="outline" onClick={() => setChangesOpen(true)}>
                        <MessageSquareWarning /> Request changes <kbd className="text-[10px] opacity-70">R</kbd>
                      </Button>
                    </div>
                  </div>

                  <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
                    <div>
                      {current.versions.length ? (
                        <Tabs defaultValue={current.versions[0].id} key={current.id}>
                          <TabsList className="mb-3">
                            {current.versions.map((v) => <TabsTrigger key={v.id} value={v.id}>{platformMeta(v.platform).label}</TabsTrigger>)}
                          </TabsList>
                          {current.versions.map((v) => (
                            <TabsContent key={v.id} value={v.id}>
                              <PlatformPreview version={v} title={current.title} thumbUrl={current.thumbUrl} />
                            </TabsContent>
                          ))}
                        </Tabs>
                      ) : (
                        <EmptyState title="No platform versions" />
                      )}
                    </div>
                    <div className="space-y-4">
                      {current.qa && <QAChecklist report={current.qa} compact />}
                      <div>
                        <h3 className="mb-2 text-xs font-medium text-muted-foreground">Agent notes</h3>
                        <ul className="space-y-2">
                          {current.comments.filter((c) => c.author.kind === 'agent').map((c) => (
                            <li key={c.id} className="flex gap-2 text-sm">
                              <OwnerAvatar owner={c.author} />
                              <p><span className="font-medium">{ownerName(c.author)}:</span> {c.body}</p>
                            </li>
                          ))}
                          {!current.comments.some((c) => c.author.kind === 'agent') && <li className="text-sm text-muted-foreground">No notes.</li>}
                        </ul>
                      </div>
                    </div>
                  </div>
                </Card>
              )}
            </div>
          )
        }
      </DataState>
      <RequestChangesDialog piece={current} open={changesOpen} onOpenChange={setChangesOpen} />
    </div>
  );
}
