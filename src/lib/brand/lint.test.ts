import { describe, expect, it } from 'vitest';
import { captionFor } from '@/mocks/content';
import { lintCopy, lintScore } from './lint';
import { experimentTag, expCode, experimentDay, formatRupees } from '@/lib/experiments';

const result = (checks: ReturnType<typeof lintCopy>, rule: string) => checks.find((c) => c.rule.startsWith(rule))?.result;

describe('brand lint', () => {
  it('passes the default drafts for every platform', () => {
    for (const platform of ['instagram', 'youtube', 'linkedin', 'x'] as const) {
      const hashtags = platform === 'instagram' ? ['buildinpublic', 'bhubaneswar', 'aiagents'] : [];
      const checks = lintCopy({ platform, caption: captionFor(platform, 'Ran the godown for a week', { code: 'EXP 019', day: 4 }), hashtags });
      expect(checks.filter((c) => c.result === 'fail')).toEqual([]);
    }
  });

  it('fails banned phrases and a missing experiment number', () => {
    const checks = lintCopy({ platform: 'linkedin', caption: 'Excited to announce our synergy. Agree?', hashtags: [] });
    expect(result(checks, 'No jargon')).toBe('fail');
    expect(checks.find((c) => c.rule.startsWith('No jargon'))?.note).toContain('excited to announce');
    expect(result(checks, 'Has the experiment number')).toBe('fail');
    expect(lintScore(checks)).toBeLessThan(70);
  });

  it('checks hashtags, links and emoji per platform', () => {
    expect(result(lintCopy({ platform: 'instagram', caption: 'exp 027 · day 9', hashtags: ['one'] }), 'Hashtags')).toBe('warn');
    expect(result(lintCopy({ platform: 'x', caption: 'exp 027 see https://a.co 🚀🔥', hashtags: [] }), 'No links')).toBe('warn');
    expect(result(lintCopy({ platform: 'x', caption: 'exp 027 🚀🔥', hashtags: [] }), 'At most one emoji')).toBe('warn');
    expect(result(lintCopy({ platform: 'linkedin', caption: 'This first line is far too long for a LinkedIn hook to work well today', hashtags: [] }), 'Hook under 12 words')).toBe('warn');
  });
});

describe('experiment helpers', () => {
  it('formats tags, codes, days and rupees', () => {
    expect(expCode(7)).toBe('EXP 007');
    expect(experimentTag({ number: 27, status: 'running' }, { name: 'GROUND' })).toBe('EXP 027 · GROUND · RUNNING');
    expect(experimentDay({ startedAt: '2026-11-01T00:00:00Z', endedAt: '2026-11-09T00:00:00Z' })).toBe(9);
    expect(formatRupees(110000)).toBe('₹1,10,000');
  });
});
