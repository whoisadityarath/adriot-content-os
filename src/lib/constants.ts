import type { AgentId, Owner, Platform, Stage } from '@/types';

export const OWNER_ADITYA: Owner = { kind: 'human', userId: 'aditya' };
export const agentOwner = (agentId: AgentId): Owner => ({ kind: 'agent', agentId });

export interface PlatformMeta {
  id: Platform;
  label: string;
  short: string;
  /** Token in tokens.css. */
  token: string;
  /** Character limit for the main caption / text. */
  limit: number;
  limitNote: string;
}

export const PLATFORMS: PlatformMeta[] = [
  { id: 'instagram', label: 'Instagram', short: 'IG', token: 'platform-ig', limit: 2200, limitNote: 'Caption' },
  { id: 'youtube', label: 'YouTube', short: 'YT', token: 'platform-yt', limit: 5000, limitNote: 'Description' },
  { id: 'linkedin', label: 'LinkedIn', short: 'IN', token: 'platform-li', limit: 3000, limitNote: 'Post' },
  { id: 'x', label: 'X', short: 'X', token: 'platform-x', limit: 280, limitNote: 'Per post' },
];

export const PLATFORM_IDS = PLATFORMS.map((p) => p.id);

export function platformMeta(id: Platform): PlatformMeta {
  return PLATFORMS.find((p) => p.id === id)!;
}

export function isPlatform(v: string | null | undefined): v is Platform {
  return !!v && (PLATFORM_IDS as string[]).includes(v);
}

export const STAGES: { id: Stage; label: string }[] = [
  { id: 'idea', label: 'Idea' },
  { id: 'scripting', label: 'Scripting' },
  { id: 'ready_to_film', label: 'Ready to Film' },
  { id: 'editing', label: 'Editing' },
  { id: 'repurposing', label: 'Repurposing' },
  { id: 'brand_qa', label: 'Brand QA' },
  { id: 'awaiting_approval', label: 'Awaiting Approval' },
  { id: 'scheduled', label: 'Scheduled' },
  { id: 'live', label: 'Live' },
];

export const STAGE_LABEL: Record<Stage, string> = {
  ...(Object.fromEntries(STAGES.map((s) => [s.id, s.label])) as Record<Stage, string>),
  archived: 'Archived',
};

export const SOURCE_LABEL = {
  trend_scout: 'Trend Scout',
  strategist: 'Strategist',
  aditya: 'Aditya',
  repurposed: 'Repurposed',
} as const;

export const USERS: Record<string, string> = {
  aditya: 'Aditya',
  u_editor: 'Studio Editor',
  u_designer: 'Designer',
  u_ops: 'Ops Assistant',
  u_writer: 'Writer',
};
