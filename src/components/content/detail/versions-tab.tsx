'use client';

import type { AspectRatio, ContentPiece, PlatformVersion } from '@/types';
import { repos } from '@/lib/data';
import { platformMeta } from '@/lib/constants';
import { formatDate } from '@/lib/utils/format';
import { Input, Label, Select, Textarea } from '@/components/ui/primitives';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/controls';
import { EmptyState } from '@/components/common/states';
import { PlatformPreview } from '../platform-preview';
import { cn } from '@/lib/utils/cn';
import { lintCopy, lintScore } from '@/lib/brand/lint';
import { ScoreBadge } from '@/components/common/badges';
import { QA_ICON } from '../qa-checklist';

/** Instant rule checks from the Brand Brain. Brand QA does the judgement calls. */
function BrandCheck({ version }: { version: PlatformVersion }) {
  const checks = lintCopy(version);
  return (
    <div className="rounded-md border p-3" aria-live="polite">
      <p className="mb-2 flex items-center gap-2 text-xs font-medium">
        Brand check <ScoreBadge score={lintScore(checks)} />
      </p>
      <ul className="space-y-1">
        {checks.map((c) => (
          <li key={c.rule} className="flex gap-2 text-xs">
            <span className="shrink-0">{QA_ICON[c.result]}</span>
            <span>
              {c.rule}
              {c.note && <span className="text-muted-foreground"> · {c.note}</span>}
              {c.fix && c.result !== 'pass' && <span className="text-muted-foreground"> · {c.fix}</span>}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Per-platform character check. X threads are checked post by post. */
export function charCheck(v: Pick<PlatformVersion, 'platform' | 'caption' | 'hashtags'>) {
  const meta = platformMeta(v.platform);
  const text = v.caption + (v.hashtags.length ? ` ${v.hashtags.map((h) => `#${h}`).join(' ')}` : '');
  if (v.platform === 'x') {
    const parts = v.caption.split(/\n\s*\n/).filter(Boolean);
    const longest = Math.max(0, ...parts.map((p) => p.length));
    return { count: longest, limit: meta.limit, over: longest > meta.limit, label: `Longest post: ${longest}/${meta.limit}` };
  }
  return { count: text.length, limit: meta.limit, over: text.length > meta.limit, label: `${text.length}/${meta.limit}` };
}

function VersionEditor({ piece, version }: { piece: ContentPiece; version: PlatformVersion }) {
  const meta = platformMeta(version.platform);
  const check = charCheck(version);
  const save = (patch: Partial<PlatformVersion>) => repos.content.updateVersion(piece.id, version.id, patch);
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_auto]">
      <div className="space-y-4">
        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <Label htmlFor={`cap-${version.id}`}>{meta.limitNote} {version.platform === 'x' && '(blank line between posts)'}</Label>
            <span className={cn('text-xs', check.over ? 'font-semibold text-danger' : 'text-muted-foreground')} aria-live="polite">
              {check.label}
            </span>
          </div>
          <Textarea
            id={`cap-${version.id}`}
            key={`${version.id}-${piece.updatedAt}`}
            className="min-h-48"
            defaultValue={version.caption}
            onBlur={(e) => e.target.value !== version.caption && save({ caption: e.target.value })}
          />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1">
            <Label htmlFor={`tags-${version.id}`}>Hashtags (comma separated)</Label>
            <Input
              id={`tags-${version.id}`}
              key={`t-${version.id}-${piece.updatedAt}`}
              defaultValue={version.hashtags.join(', ')}
              onBlur={(e) => save({ hashtags: e.target.value.split(',').map((t) => t.trim().replace(/^#/, '')).filter(Boolean) })}
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor={`ar-${version.id}`}>Aspect ratio</Label>
            <Select id={`ar-${version.id}`} value={version.aspectRatio} onChange={(e) => save({ aspectRatio: e.target.value as AspectRatio })}>
              {['9:16', '1:1', '4:5', '16:9'].map((a) => <option key={a}>{a}</option>)}
            </Select>
          </div>
        </div>
        <BrandCheck version={version} />
        <p className="text-xs text-muted-foreground">
          {version.publishedAt ? `Published ${formatDate(version.publishedAt, 'datetime')}` : version.scheduledAt ? `Scheduled ${formatDate(version.scheduledAt, 'datetime')}` : 'Not scheduled'}
          {' · '}{version.kind.replace('_', ' ')}
        </p>
      </div>
      <div>
        <p className="mb-2 text-xs font-medium text-muted-foreground">Preview</p>
        <PlatformPreview version={version} title={piece.title} thumbUrl={piece.thumbUrl} />
      </div>
    </div>
  );
}

export function VersionsTab({ piece }: { piece: ContentPiece }) {
  if (!piece.versions.length) {
    return <EmptyState title="No platform versions yet" description="Move this piece to Repurposing and the Repurposer agent will create them." />;
  }
  return (
    <Tabs defaultValue={piece.versions[0].id}>
      <TabsList className="mb-4">
        {piece.versions.map((v) => (
          <TabsTrigger key={v.id} value={v.id}>
            {platformMeta(v.platform).label}
            {charCheck(v).over && <span className="ml-1 text-danger" aria-label="over limit">!</span>}
          </TabsTrigger>
        ))}
      </TabsList>
      {piece.versions.map((v) => (
        <TabsContent key={v.id} value={v.id}>
          <VersionEditor piece={piece} version={v} />
        </TabsContent>
      ))}
    </Tabs>
  );
}
