import { describe, expect, it } from 'vitest';
import { charCheck } from '@/components/content/detail/versions-tab';
import { formatCompact, formatDate, formatRelative } from './format';

describe('formatCompact', () => {
  it('formats large numbers', () => {
    expect(formatCompact(12400)).toBe('12.4K');
    expect(formatCompact(950)).toBe('950');
    expect(formatCompact(undefined)).toBe('–');
  });
});

describe('formatDate', () => {
  it('uses Asia/Kolkata by default', () => {
    // 20:00 UTC is 01:30 the next day in India.
    expect(formatDate('2026-01-01T20:00:00Z', 'short')).toBe('2 Jan');
  });
});

describe('formatRelative', () => {
  it('describes past and future times', () => {
    const now = new Date('2026-01-01T12:00:00Z');
    expect(formatRelative('2026-01-01T10:00:00Z', now)).toBe('2h ago');
    expect(formatRelative('2026-01-04T12:00:00Z', now)).toBe('in 3d');
  });
});

describe('charCheck', () => {
  it('checks X threads post by post', () => {
    const ok = charCheck({ platform: 'x', caption: 'short\n\nalso short', hashtags: [] });
    expect(ok.over).toBe(false);
    const over = charCheck({ platform: 'x', caption: 'a'.repeat(281), hashtags: [] });
    expect(over.over).toBe(true);
  });
});
