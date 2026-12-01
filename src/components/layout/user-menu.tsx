'use client';

import { LayoutGrid, LogOut } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { repos } from '@/lib/data';
import { useCurrentUser } from '@/hooks/use-data';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/overlays';

export function UserMenu() {
  const user = useCurrentUser().data;
  const router = useRouter();
  if (!user) return null;
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={`Account: ${user.name}`}
          className="inline-flex size-8 items-center justify-center rounded-full bg-foreground text-xs font-semibold text-background"
        >
          {user.name.slice(0, 1).toUpperCase()}
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-60 p-0">
        <div className="border-b px-3 py-2">
          <p className="text-sm font-medium">{user.name}</p>
          <p className="truncate text-xs text-muted-foreground">{user.email}</p>
        </div>
        <Link href="/workspaces" className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-muted">
          <LayoutGrid className="size-4" /> All workspaces
        </Link>
        <button
          type="button"
          className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-muted"
          onClick={async () => {
            await repos.auth.signOut();
            router.replace('/login');
          }}
        >
          <LogOut className="size-4" /> Sign out
        </button>
      </PopoverContent>
    </Popover>
  );
}
