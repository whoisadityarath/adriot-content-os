'use client';

import { ArrowRight, Plus } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import type { Workspace } from '@/types';
import { repos } from '@/lib/data';
import { useCurrentUser, useWorkspaces } from '@/hooks/use-data';
import { formatDate } from '@/lib/utils/format';
import { Card, Skeleton } from '@/components/ui/primitives';
import { Logo } from '@/components/layout/logo';
import { ThemeToggle } from '@/components/layout/theme-toggle';
import { UserMenu } from '@/components/layout/user-menu';
import { NewWorkspaceDialog } from './new-workspace-dialog';

function WorkspaceCard({ ws, onOpen }: { ws: Workspace; onOpen: () => void }) {
  return (
    <button type="button" onClick={onOpen} className="group text-left">
      <Card className="flex h-full min-h-44 flex-col p-5 transition-colors group-hover:border-foreground/40">
        <div className="flex items-start justify-between gap-2">
          <span className="inline-flex size-10 items-center justify-center rounded-md border bg-muted font-mono text-base font-medium" aria-hidden>
            {ws.name.slice(0, 1).toUpperCase()}
          </span>
          <span className="font-mono text-[11px] uppercase tracking-wide text-muted-foreground">{ws.kind === 'demo' ? 'Example data' : 'Workspace'}</span>
        </div>
        <h2 className="mt-4 text-lg font-semibold">{ws.name}</h2>
        {ws.description && <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{ws.description}</p>}
        <div className="mt-auto flex items-center justify-between pt-4 text-xs text-muted-foreground">
          <span>Created {formatDate(ws.createdAt, 'short')}</span>
          <span className="inline-flex items-center gap-1 text-foreground group-hover:underline">
            Open <ArrowRight className="size-3" />
          </span>
        </div>
      </Card>
    </button>
  );
}

export function WorkspaceHome() {
  const router = useRouter();
  const user = useCurrentUser();
  const workspaces = useWorkspaces();
  const [open, setOpen] = useState(false);

  // Signed out: go to the sign-in page.
  useEffect(() => {
    if (user.data === null) router.replace('/login?next=/workspaces');
  }, [user.data, router]);

  const openWorkspace = async (id: string) => {
    await repos.workspaces.open(id);
    router.push('/');
  };

  return (
    <div className="min-h-dvh">
      <header className="flex items-center justify-between px-4 py-5 md:px-8">
        <Logo />
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <UserMenu />
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 pb-16 pt-6 md:px-8">
        <h1 className="text-2xl font-bold tracking-tight">{user.data ? `Hi ${user.data.name}, pick a workspace` : 'Workspaces'}</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Each workspace is its own content OS: Brand Brain, ideas, pipeline, Log, agents and analytics.
        </p>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {!workspaces.data
            ? Array.from({ length: 2 }, (_, i) => <Skeleton key={i} className="h-44" />)
            : workspaces.data.map((ws) => <WorkspaceCard key={ws.id} ws={ws} onOpen={() => openWorkspace(ws.id)} />)}
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="flex min-h-44 flex-col items-center justify-center gap-2 rounded-lg border border-dashed text-sm text-muted-foreground transition-colors hover:border-foreground/40 hover:text-foreground"
          >
            <span className="inline-flex size-10 items-center justify-center rounded-full border">
              <Plus className="size-5" aria-hidden />
            </span>
            New workspace
          </button>
        </div>
      </main>
      <NewWorkspaceDialog open={open} onOpenChange={setOpen} />
    </div>
  );
}
