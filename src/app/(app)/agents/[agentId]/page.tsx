import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { AgentId } from '@/types';
import { AgentDetail } from '@/components/agents/agent-detail';
import { AGENT_REGISTRY } from '@/lib/agents/registry';

type Props = { params: Promise<{ agentId: string }> };

const find = (id: string) => AGENT_REGISTRY.find((a) => a.id === id);

export function generateStaticParams() {
  return AGENT_REGISTRY.map((a) => ({ agentId: a.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { agentId } = await params;
  return { title: find(agentId)?.name ?? 'Agent' };
}

export default async function Page({ params }: Props) {
  const { agentId } = await params;
  if (!find(agentId)) notFound();
  return <AgentDetail id={agentId as AgentId} />;
}
