// Rule-based brand checks for platform copy (Brand Guidelines §8–12).
// Runs instantly in the editor; the Brand QA agent does the judgement calls.
import type { Platform, QACheck } from '@/types';

/** Phrases from the don'ts list. Matching is case-insensitive. */
export const BANNED_PHRASES = [
  'hey guys',
  'welcome back',
  'excited to announce',
  'unpopular opinion',
  'synergy',
  'leverage',
  'thrilled',
  'agree?',
  'comment yes',
  'game-changer',
  'game changer',
];

const HASHTAG_RANGE: Partial<Record<Platform, [number, number]>> = {
  instagram: [3, 5],
  linkedin: [0, 2],
  x: [0, 1],
};

const HONEST = /didn[’']?t|failed|wrong|mistake|lost|broke|still figuring|not work/i;
const EXP = /\bexp\s?\d{3}\b/i;
const URL_RE = /https?:\/\/\S+/i;
const EMOJI = /\p{Extended_Pictographic}/gu;

export interface LintInput {
  platform: Platform;
  caption: string;
  hashtags: string[];
}

export function lintCopy({ platform, caption, hashtags }: LintInput): QACheck[] {
  const text = caption.toLowerCase();
  const checks: QACheck[] = [];

  const banned = BANNED_PHRASES.filter((p) => text.includes(p));
  checks.push(
    banned.length
      ? { rule: 'No jargon, guru talk or engagement bait', result: 'fail', note: `Found: ${banned.map((b) => `"${b}"`).join(', ')}`, fix: 'Open with a specific moment or number instead.' }
      : { rule: 'No jargon, guru talk or engagement bait', result: 'pass' },
  );

  checks.push(
    EXP.test(caption)
      ? { rule: 'Has the experiment number', result: 'pass' }
      : { rule: 'Has the experiment number', result: 'fail', fix: 'Add the tag, e.g. "exp 027 · day 9". Keep it on every version.' },
  );

  checks.push(
    /\d/.test(caption.replace(EXP, ''))
      ? { rule: 'One real number or receipt', result: 'pass' }
      : { rule: 'One real number or receipt', result: 'warn', fix: 'Add one real number: ₹, users, retailers or days.' },
  );

  checks.push(
    HONEST.test(caption)
      ? { rule: 'Honest about what didn’t work', result: 'pass' }
      : { rule: 'Honest about what didn’t work', result: 'warn', fix: 'Add one honest line about what didn’t work.' },
  );

  const range = HASHTAG_RANGE[platform];
  if (range) {
    const inline = caption.match(/(^|\s)#\w+/g)?.length ?? 0;
    const n = hashtags.length + inline;
    const [min, max] = range;
    checks.push(
      n >= min && n <= max
        ? { rule: `Hashtags: ${min}–${max}`, result: 'pass' }
        : { rule: `Hashtags: ${min}–${max}`, result: 'warn', note: `${n} hashtag${n === 1 ? '' : 's'}.` },
    );
  }

  if (platform === 'x' || platform === 'linkedin') {
    checks.push(
      URL_RE.test(caption)
        ? { rule: 'No links in the post', result: 'warn', fix: platform === 'x' ? 'Move the link to a reply.' : 'Move the link to the comments.' }
        : { rule: 'No links in the post', result: 'pass' },
    );
  }

  if (platform === 'x') {
    const emoji = caption.match(EMOJI)?.length ?? 0;
    checks.push(emoji <= 1 ? { rule: 'At most one emoji', result: 'pass' } : { rule: 'At most one emoji', result: 'warn', note: `${emoji} emoji.` });
  }

  if (platform === 'linkedin') {
    const words = caption.trim().split('\n')[0].split(/\s+/).filter(Boolean).length;
    checks.push(
      words < 12
        ? { rule: 'Hook under 12 words', result: 'pass' }
        : { rule: 'Hook under 12 words', result: 'warn', note: `First line has ${words} words.` },
    );
  }

  return checks;
}

/** 0–100, same scoring as the Brand QA report. */
export function lintScore(checks: QACheck[]): number {
  if (!checks.length) return 100;
  return Math.round((checks.reduce((s, c) => s + (c.result === 'pass' ? 1 : c.result === 'warn' ? 0.5 : 0), 0) / checks.length) * 100);
}
