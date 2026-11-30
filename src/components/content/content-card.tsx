'use client';

import Image from 'next/image';
import Link from 'next/link';
import { CheckCircle2, ImageIcon } from 'lucide-react';
import type { ContentPiece, Experiment, Pillar, VideoFormat } from '@/types';
import { formatDate } from '@/lib/utils/format';
import { HealthPill, OwnerAvatar, PlatformBadges } from '@/components/common/badges';
import { ExperimentTag } from '@/components/common/experiment-tag';
import { cn } from '@/lib/utils/cn';

export function Thumb({ src, alt, className }: { src?: string; alt: string; className?: string }) {
  return (
    <div className={cn('relative overflow-hidden rounded-md bg-muted', className)}>
      {src ? (
        <Image src={src} alt={alt} fill sizes="320px" className="object-cover" unoptimized />
      ) : (
        <div className="flex size-full items-center justify-center text-muted-foreground">
          <ImageIcon className="size-5" aria-hidden />
        </div>
      )}
    </div>
  );
}

export interface CardContext {
  formats: VideoFormat[];
  experiments?: Experiment[];
  pillars?: Pillar[];
}

export function ContentCard({ piece, formats, experiments, pillars, dragging }: CardContext & { piece: ContentPiece; dragging?: boolean }) {
  const platforms = piece.versions.length ? [...new Set(piece.versions.map((v) => v.platform))] : [];
  const format = formats.find((f) => f.id === piece.formatId);
  const exp = experiments?.find((e) => e.id === piece.experimentId);
  const pillar = pillars?.find((p) => p.id === piece.pillarId);
  return (
    <div className={cn('rounded-md border bg-card p-2.5 shadow-sm transition-shadow', dragging && 'shadow-lg ring-2 ring-accent')}>
      <Thumb src={piece.thumbUrl} alt="" className="mb-2 aspect-video w-full" />
      {exp && <ExperimentTag experiment={exp} pillar={pillar} className="mb-1.5" />}
      <Link href={`/content/${piece.id}`} className="line-clamp-2 text-sm font-medium hover:underline" onPointerDown={(e) => e.stopPropagation()}>
        {piece.title}
      </Link>
      {format && <p className="mt-0.5 truncate text-xs text-muted-foreground">{format.name}</p>}
      <div className="mt-2 flex flex-wrap items-center gap-1">
        {platforms.length > 0 && <PlatformBadges platforms={platforms} />}
        {piece.approvedAt && piece.stage === 'awaiting_approval' && (
          <span className="inline-flex items-center gap-0.5 text-[11px] text-success"><CheckCircle2 className="size-3" /> Approved</span>
        )}
      </div>
      <div className="mt-2 flex items-center justify-between gap-2">
        <OwnerAvatar owner={piece.owner} />
        <div className="flex items-center gap-1.5">
          {piece.dueDate && <span className="text-[11px] text-muted-foreground">{formatDate(piece.dueDate, 'short')}</span>}
          <HealthPill health={piece.health} />
        </div>
      </div>
    </div>
  );
}
