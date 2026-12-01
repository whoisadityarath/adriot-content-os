import { describe, expect, it } from 'vitest';
import { buildBrandBrain } from '@/mocks/brand-guide';
import { buildBlankBrand } from '@/mocks/blank';
import { BRAIN_EDGES, BRAIN_NODES, nextMessage } from './graph';
import { identityProgress, identityScore, isWritten } from './identity';

describe('brain graph', () => {
  it('only connects known nodes and links every agent to the Brand Brain', () => {
    const ids = new Set(BRAIN_NODES.map((n) => n.id));
    for (const e of BRAIN_EDGES) {
      expect(ids.has(e.from)).toBe(true);
      expect(ids.has(e.to)).toBe(true);
    }
    const agents = BRAIN_NODES.filter((n) => n.id !== 'core' && n.id !== 'you');
    expect(agents).toHaveLength(8);
    for (const a of agents) expect(BRAIN_EDGES.some((e) => e.from === 'core' && e.to === a.id)).toBe(true);
  });

  it('never sends messages from a paused agent', () => {
    let r = 0;
    const rand = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
    for (let i = 0; i < 300; i++) {
      const m = nextMessage(i, { analytics: 'paused' }, [{ name: 'BUILD' }], rand);
      expect(m.from).not.toBe('analytics');
    }
  });
});

describe('identity progress', () => {
  it('treats the starter outline as not written', () => {
    expect(isWritten('<p>Not written yet. Who is it for?</p>')).toBe(false);
    expect(isWritten('<p>For 18–28 year olds who want to build something.</p>')).toBe(true);
  });

  it('scores the Adriot brand high and a new workspace low', () => {
    const full = identityScore(identityProgress(buildBrandBrain(Date.now())));
    const blank = identityProgress(buildBlankBrand('Kalinga Coffee', Date.now()));
    expect(full).toBeGreaterThanOrEqual(90);
    expect(identityScore(blank)).toBeLessThan(25);
    expect(blank.find((p) => p.id === 'identity')?.missing).toBe('mission');
  });
});
