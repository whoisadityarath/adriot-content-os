// How complete a workspace's brand identity is, part by part.
// The Brain shows these as meters the agents are "building".
import type { BrandBrain } from '@/types';

export interface IdentityPart {
  id: string;
  label: string;
  /** 0–100 */
  pct: number;
  /** What is still missing, in plain words. */
  missing?: string;
}

/** Rich text counts as written when it has real words and is not the starter outline. */
export function isWritten(html: string | undefined): boolean {
  const text = (html ?? '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  return text.length >= 20 && !text.startsWith('Not written yet');
}

const ratio = (have: number, need: number) => Math.round(Math.min(1, have / need) * 100);
const avg = (...n: number[]) => Math.round(n.reduce((a, b) => a + b, 0) / n.length);
const firstMissing = (checks: [boolean, string][]) => checks.find(([ok]) => !ok)?.[1];

export function identityProgress(b: BrandBrain): IdentityPart[] {
  const id = b.identity;
  const identityChecks: [boolean, string][] = [
    [isWritten(id.mission), 'mission'],
    [isWritten(id.positioning), 'positioning'],
    [isWritten(id.audience), 'audience'],
    [id.pillars.length >= 3, 'at least 3 pillars'],
    [isWritten(id.contentSystem), 'content system'],
  ];
  const v = b.voice;
  const vis = b.visual;
  const guide = b.editingGuide.sections;
  const pb = b.playbook;

  return [
    {
      id: 'identity',
      label: 'Identity',
      pct: ratio(identityChecks.filter(([ok]) => ok).length, identityChecks.length),
      missing: firstMissing(identityChecks),
    },
    {
      id: 'voice',
      label: 'Voice',
      pct: avg(ratio(v.dos.length, 3), ratio(v.donts.length, 3), isWritten(v.examples) ? 100 : 0),
      missing: firstMissing([[v.dos.length >= 3, '3 do phrases'], [v.donts.length >= 3, '3 don’t phrases'], [isWritten(v.examples), 'example posts']]),
    },
    {
      id: 'visual',
      label: 'Visual',
      pct: avg(ratio(vis.palette.length, 2), ratio(vis.fonts.length, 1), isWritten(vis.thumbnailRules) ? 100 : 0, isWritten(vis.captionStyle) ? 100 : 0),
      missing: firstMissing([[vis.palette.length >= 2, 'colours'], [vis.fonts.length >= 1, 'fonts'], [isWritten(vis.thumbnailRules), 'thumbnail rules'], [isWritten(vis.captionStyle), 'caption style']]),
    },
    { id: 'formats', label: 'Formats', pct: ratio(b.formats.length, 3), missing: b.formats.length < 3 ? 'at least 3 formats' : undefined },
    {
      id: 'editing',
      label: 'Editing style',
      pct: ratio(guide.filter((s) => isWritten(s.body)).length, Math.max(1, guide.length)),
      missing: guide.find((s) => !isWritten(s.body))?.title.toLowerCase(),
    },
    {
      id: 'playbook',
      label: 'Playbook',
      pct: avg(
        ratio(pb.process.filter((s) => isWritten(s.body)).length, Math.max(1, pb.process.length)),
        ratio(pb.platforms.filter((p) => isWritten(p.rules)).length, Math.max(1, pb.platforms.length)),
        ratio(pb.adriotTest.length, 3),
      ),
      missing: firstMissing([[pb.process.every((s) => isWritten(s.body)), 'process steps'], [pb.platforms.every((p) => isWritten(p.rules)), 'platform rules'], [pb.adriotTest.length >= 3, 'brand test questions']]),
    },
    { id: 'creators', label: 'Creators to study', pct: ratio(b.inspirations.length, 5), missing: b.inspirations.length < 5 ? 'at least 5 creators' : undefined },
  ];
}

export function identityScore(parts: IdentityPart[]): number {
  return parts.length ? Math.round(parts.reduce((s, p) => s + p.pct, 0) / parts.length) : 0;
}
