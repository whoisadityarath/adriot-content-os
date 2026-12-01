import type { Metadata } from 'next';
import { WorkspaceHome } from '@/components/workspaces/workspace-home';

export const metadata: Metadata = { title: 'Workspaces' };

export default function Page() {
  return <WorkspaceHome />;
}
