'use client';

import { useEffect, type ReactNode } from 'react';
import { useUi } from '@/lib/ui-store';
import { AuthGate } from './auth-gate';
import { CommandPalette } from './command-palette';
import { NewIdeaDialog } from './new-idea-dialog';
import { Sidebar } from './sidebar';
import { Topbar } from './topbar';

export function AppShell({ children }: { children: ReactNode }) {
  useEffect(() => {
    void useUi.persist.rehydrate();
  }, []);

  return (
    <AuthGate>
    <div className="flex min-h-dvh">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-50 focus:rounded-md focus:bg-background focus:p-2">
        Skip to content
      </a>
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar />
        <main id="main" className="mx-auto w-full max-w-[1600px] flex-1 p-4 md:p-6">
          {children}
        </main>
      </div>
      <CommandPalette />
      <NewIdeaDialog />
    </div>
    </AuthGate>
  );
}
