'use client';

import Link from 'next/link';
import { Bell, Menu, Plus, Search } from 'lucide-react';
import { repos } from '@/lib/data';
import { useAgents, useNotifications } from '@/hooks/use-data';
import { useUi } from '@/lib/ui-store';
import { formatRelative } from '@/lib/utils/format';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/overlays';
import { ThemeToggle } from './theme-toggle';
import { UserMenu } from './user-menu';

function AgentStatus() {
  const { data } = useAgents();
  const running = data?.filter((a) => a.status === 'running').length ?? 0;
  const failed = data?.filter((a) => a.status === 'failed').length ?? 0;
  return (
    <Link
      href="/agents"
      className="hidden items-center gap-2 rounded-md border px-2.5 py-1.5 text-xs text-muted-foreground hover:text-foreground lg:flex"
    >
      <span className="relative flex size-2">
        {running > 0 && <span className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-60" />}
        <span className="relative inline-flex size-2 rounded-full bg-success" />
      </span>
      {data ? `${running} agent${running === 1 ? '' : 's'} running` : 'Agents…'}
      {failed > 0 && <span className="text-danger">· {failed} failed</span>}
    </Link>
  );
}

function NotificationsBell() {
  const { data } = useNotifications();
  const unread = data?.filter((n) => !n.read).length ?? 0;
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" aria-label={`Notifications${unread ? `, ${unread} unread` : ''}`} className="relative">
          <Bell />
          {unread > 0 && <span className="absolute right-2 top-2 size-2 rounded-full bg-danger" aria-hidden />}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 p-0">
        <div className="flex items-center justify-between border-b px-3 py-2">
          <p className="text-sm font-medium">Notifications</p>
          <button type="button" className="text-xs underline decoration-accent decoration-2 underline-offset-4 hover:text-accent" onClick={() => repos.activity.markAllRead()}>
            Mark all read
          </button>
        </div>
        <ul className="max-h-80 overflow-y-auto">
          {data?.length === 0 && <li className="p-4 text-sm text-muted-foreground">You are all caught up.</li>}
          {data?.map((n) => (
            <li key={n.id}>
              <Link href={n.href} className="flex gap-2 px-3 py-2 text-sm hover:bg-muted">
                {!n.read && <span className="mt-1.5 size-2 shrink-0 rounded-full bg-accent" aria-label="Unread" />}
                <span className={n.read ? 'pl-4 text-muted-foreground' : ''}>
                  {n.text}
                  <span className="block text-xs text-muted-foreground">{formatRelative(n.createdAt)}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  );
}

export function Topbar() {
  const { setPalette, setNewIdea, setMobileNav } = useUi();
  return (
    <header className="sticky top-0 z-30 flex h-topbar items-center gap-2 border-b bg-background/90 px-4 backdrop-blur">
      <Button variant="ghost" size="icon" className="md:hidden" aria-label="Open menu" onClick={() => setMobileNav(true)}>
        <Menu />
      </Button>
      <button
        type="button"
        onClick={() => setPalette(true)}
        className="flex h-9 flex-1 items-center gap-2 rounded-md border bg-muted/50 px-3 text-sm text-muted-foreground hover:bg-muted sm:max-w-sm"
      >
        <Search className="size-4" aria-hidden />
        <span className="flex-1 text-left">Search…</span>
        <kbd className="hidden rounded border bg-background px-1.5 text-[10px] sm:inline">Ctrl K</kbd>
      </button>
      <div className="ml-auto flex items-center gap-1">
        <AgentStatus />
        <Button size="sm" onClick={() => setNewIdea(true)}>
          <Plus /> <span className="hidden sm:inline">New idea</span>
        </Button>
        <NotificationsBell />
        <ThemeToggle />
        <UserMenu />
      </div>
    </header>
  );
}
