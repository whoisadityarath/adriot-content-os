'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';
import { useActiveWorkspace, useCurrentUser } from '@/hooks/use-data';
import { Logo } from './logo';

/**
 * Mock-phase guard for the app pages: signed out → /login, no workspace open → /workspaces.
 * Real protection moves to the server (middleware + Supabase session) with the backend.
 */
export function AuthGate({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const user = useCurrentUser();
  const workspace = useActiveWorkspace();

  const signedOut = user.data === null;
  const noWorkspace = user.data && workspace.data === null;

  useEffect(() => {
    if (signedOut) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    else if (noWorkspace) router.replace('/workspaces');
  }, [signedOut, noWorkspace, pathname, router]);

  if (!user.data || !workspace.data) {
    return (
      <div className="flex min-h-dvh items-center justify-center" aria-busy="true" aria-label="Loading">
        <Logo className="animate-pulse" />
      </div>
    );
  }
  // Re-mount pages when the workspace changes so no page shows the previous workspace's data.
  return <div key={workspace.data.id} className="contents">{children}</div>;
}
