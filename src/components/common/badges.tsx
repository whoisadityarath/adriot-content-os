import { Bot, User } from 'lucide-react';
import type { Health, Owner, Pillar, Platform, Stage } from '@/types';
import { platformMeta, STAGE_LABEL, USERS } from '@/lib/constants';
import { agentName } from '@/lib/agents/registry';
import { cn } from '@/lib/utils/cn';
import { Badge } from '@/components/ui/primitives';

const platformClass: Record<Platform, string> = {
  instagram: 'bg-platform-ig/15 text-platform-ig',
  youtube: 'bg-platform-yt/15 text-platform-yt',
  linkedin: 'bg-platform-li/15 text-platform-li',
  x: 'bg-platform-x/15 text-platform-x',
};

export function PlatformBadge({ platform, full = false }: { platform: Platform; full?: boolean }) {
  const meta = platformMeta(platform);
  return (
    <span
      className={cn('inline-flex items-center rounded-sm px-1.5 py-0.5 text-[11px] font-semibold', platformClass[platform])}
      title={meta.label}
    >
      {full ? meta.label : meta.short}
    </span>
  );
}

export function PlatformBadges({ platforms }: { platforms: Platform[] }) {
  return (
    <span className="inline-flex flex-wrap gap-1">
      {platforms.map((p) => (
        <PlatformBadge key={p} platform={p} />
      ))}
    </span>
  );
}

export function StagePill({ stage }: { stage: Stage }) {
  const tone = stage === 'live' ? 'success' : stage === 'awaiting_approval' ? 'warning' : stage === 'scheduled' ? 'accent' : 'neutral';
  return <Badge tone={tone}>{STAGE_LABEL[stage]}</Badge>;
}

export function HealthPill({ health }: { health: Health }) {
  const map = {
    on_track: ['success', 'On track'],
    blocked: ['warning', 'Blocked'],
    failed: ['danger', 'Failed'],
  } as const;
  const [tone, label] = map[health];
  return <Badge tone={tone}>{label}</Badge>;
}

export function PillarTag({ pillar }: { pillar?: Pillar }) {
  if (!pillar) return null;
  return (
    // Pillars are told apart by their tag word, never by colour.
    <span className="inline-flex items-center font-mono text-[11px] font-medium uppercase tracking-wide text-muted-foreground" title={pillar.description}>
      {pillar.name}
    </span>
  );
}

export function ownerName(owner: Owner): string {
  return owner.kind === 'agent' ? agentName(owner.agentId) : (USERS[owner.userId] ?? owner.userId);
}

export function OwnerAvatar({ owner, showName = false }: { owner: Owner; showName?: boolean }) {
  const name = ownerName(owner);
  const isAgent = owner.kind === 'agent';
  return (
    <span className="inline-flex items-center gap-1.5 text-xs" title={name}>
      <span
        className={cn(
          'inline-flex size-6 items-center justify-center rounded-full text-[10px] font-semibold',
          isAgent ? 'border bg-muted text-foreground' : 'bg-foreground text-background',
        )}
        aria-hidden
      >
        {isAgent ? <Bot className="size-3.5" /> : name === 'Aditya' ? 'A' : <User className="size-3.5" />}
      </span>
      {showName && <span>{name}</span>}
    </span>
  );
}

export function ScoreBadge({ score }: { score: number }) {
  const tone = score >= 80 ? 'success' : score >= 60 ? 'warning' : 'danger';
  return <Badge tone={tone}>{score}</Badge>;
}
