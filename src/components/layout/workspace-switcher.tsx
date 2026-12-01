'use client';

import { Check, ChevronsUpDown, LayoutGrid, Plus } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { repos } from '@/lib/data';
import { useActiveWorkspace, useWorkspaces } from '@/hooks/use-data';
import { cn } from '@/lib/utils/cn';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/overlays';
import { NewWorkspaceDialog } from '@/components/workspaces/new-workspace-dialog';

const Initial = ({ name }: { name?: string }) => (
  <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-md border bg-muted font-mono text-xs font-medium" aria-hidden>
    {(name ?? '·').slice(0, 1).toUpperCase()}
  </span>
);

/** Shows the open workspace; switch, see all, or create a new one. */
export function WorkspaceSwitcher({ collapsed = false }: { collapsed?: boolean }) {
  const router = useRouter();
  const active = useActiveWorkspace().data;
  const list = useWorkspaces().data ?? [];
  const [menuOpen, setMenuOpen] = useState(false);
  const [newOpen, setNewOpen] = useState(false);

  const switchTo = async (id: string) => {
    setMenuOpen(false);
    if (id === active?.id) return;
    await repos.workspaces.open(id);
    router.push('/');
  };

  return (
    <>
      <Popover open={menuOpen} onOpenChange={setMenuOpen}>
        <PopoverTrigger asChild>
          <button
            type="button"
            aria-label={`Workspace: ${active?.name ?? 'loading'}. Switch workspace`}
            className={cn('flex w-full min-w-0 items-center gap-2 rounded-md px-1.5 py-1 text-left hover:bg-muted', collapsed && 'justify-center px-0')}
          >
            <Initial name={active?.name} />
            {!collapsed && (
              <>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold">{active?.name ?? '…'}</span>
                  <span className="block font-mono text-[10px] uppercase tracking-wide text-muted-foreground">Workspace</span>
                </span>
                <ChevronsUpDown className="size-4 shrink-0 text-muted-foreground" aria-hidden />
              </>
            )}
          </button>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-64 p-1">
          <ul className="max-h-72 overflow-y-auto">
            {list.map((ws) => (
              <li key={ws.id}>
                <button type="button" onClick={() => switchTo(ws.id)} className="flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-left text-sm hover:bg-muted">
                  <Initial name={ws.name} />
                  <span className="flex-1 truncate">{ws.name}</span>
                  {ws.id === active?.id && <Check className="size-4 text-accent" aria-label="Open now" />}
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-1 border-t pt-1">
            <button
              type="button"
              onClick={() => { setMenuOpen(false); setNewOpen(true); }}
              className="flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-left text-sm hover:bg-muted"
            >
              <Plus className="size-4" /> New workspace
            </button>
            <Link href="/workspaces" onClick={() => setMenuOpen(false)} className="flex items-center gap-2 rounded-sm px-2 py-1.5 text-sm hover:bg-muted">
              <LayoutGrid className="size-4" /> All workspaces
            </Link>
          </div>
        </PopoverContent>
      </Popover>
      <NewWorkspaceDialog open={newOpen} onOpenChange={setNewOpen} />
    </>
  );
}
