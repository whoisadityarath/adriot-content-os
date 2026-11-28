import type { Metadata } from 'next';
import { AgentConsole } from '@/components/agents/agent-console';

export const metadata: Metadata = { title: 'Agents' };

export default function Page() {
  return <AgentConsole />;
}
