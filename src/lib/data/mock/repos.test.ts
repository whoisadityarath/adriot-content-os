import { beforeEach, describe, expect, it } from 'vitest';
import { repos } from '@/lib/data';
import { buildSeed } from '@/mocks';
import { resetDb, setLatency } from './store';
import { setRunLogInterval } from './agents';

beforeEach(() => {
  localStorage.clear();
  setLatency(0);
  setRunLogInterval(0);
  resetDb();
});

describe('seed data', () => {
  it('is deterministic for the same time', () => {
    const now = Date.UTC(2026, 10, 28, 12);
    expect(buildSeed(now)).toEqual(buildSeed(now));
  });

  it('has the expected volumes', () => {
    const db = buildSeed();
    expect(db.ideas.length).toBeGreaterThanOrEqual(40);
    expect(db.content).toHaveLength(25);
    expect(db.assets).toHaveLength(60);
    expect(db.snapshots).toHaveLength(360);
    expect(db.agents).toHaveLength(8);
    expect(db.runs).toHaveLength(100);
    expect(db.insights).toHaveLength(10);
    const live = db.content.flatMap((c) => c.versions).filter((v) => v.publishedAt);
    expect(live.length).toBeGreaterThanOrEqual(15);
    expect(db.experiments.length).toBeGreaterThanOrEqual(10);
    expect(db.content.every((c) => db.experiments.some((e) => e.id === c.experimentId))).toBe(true);
    expect(db.brand.placeholder).toBe(false);
  });
});

describe('content workflow', () => {
  it('promotes an idea and walks it to Live', async () => {
    const idea = (await repos.ideas.list()).find((i) => i.status === 'new')!;
    const piece = await repos.ideas.promote(idea.id);
    expect(piece.stage).toBe('idea');
    expect((await repos.ideas.list()).find((i) => i.id === idea.id)?.status).toBe('promoted');

    for (const stage of ['scripting', 'ready_to_film', 'editing', 'repurposing', 'brand_qa', 'awaiting_approval'] as const) {
      await repos.content.moveStage(piece.id, stage);
    }
    let p = (await repos.content.get(piece.id))!;
    expect(p.versions.length).toBeGreaterThan(0);
    expect(p.qa).toBeDefined();

    await expect(repos.content.moveStage(piece.id, 'scheduled')).rejects.toThrow(/Approve/);
    await repos.content.approve(piece.id);
    await repos.content.schedule(piece.id, '2030-01-01T12:30:00.000Z');
    p = (await repos.content.get(piece.id))!;
    expect(p.stage).toBe('scheduled');
    expect(p.versions.every((v) => v.scheduledAt === '2030-01-01T12:30:00.000Z')).toBe(true);

    await repos.content.moveStage(piece.id, 'live');
    p = (await repos.content.get(piece.id))!;
    expect(p.versions.every((v) => v.publishedAt)).toBe(true);
  });

  it('request changes sends a piece back to editing and clears approval', async () => {
    const piece = (await repos.content.list()).find((c) => c.stage === 'awaiting_approval')!;
    await repos.content.approve(piece.id);
    await repos.content.requestChanges(piece.id, 'Tighter hook');
    const p = (await repos.content.get(piece.id))!;
    expect(p.stage).toBe('editing');
    expect(p.approvedAt).toBeUndefined();
    expect(p.comments.at(-1)?.body).toContain('Tighter hook');
  });

  it('rescheduling a version updates the pipeline item', async () => {
    const piece = (await repos.content.list()).find((c) => c.stage === 'scheduled')!;
    const v = piece.versions[0];
    await repos.content.rescheduleVersion(piece.id, v.id, '2031-05-05T10:00:00.000Z');
    const p = (await repos.content.get(piece.id))!;
    expect(p.versions[0].scheduledAt).toBe('2031-05-05T10:00:00.000Z');
    expect(p.updatedAt > piece.updatedAt).toBe(true);
  });
});

describe('brand and assets', () => {
  it('bumps the Brand Brain version on save', async () => {
    const before = await repos.brand.get();
    const after = await repos.brand.update({ identity: { ...before.identity, avoid: ['Politics'] } }, 'test');
    expect(after.version).toBe('v1.1');
    expect((await repos.brand.history())[0].note).toBe('test');
  });

  it('links an asset to a content piece', async () => {
    const asset = (await repos.assets.list()).find((a) => a.contentIds.length === 0)!;
    const piece = (await repos.content.list())[0];
    await repos.assets.link(asset.id, piece.id);
    expect((await repos.content.get(piece.id))!.assetIds).toContain(asset.id);
  });
});

describe('agents', () => {
  it('Trend Scout run adds ideas and a feed event', async () => {
    const before = (await repos.ideas.list()).length;
    const lines: string[] = [];
    const run = await repos.agents.runNow('trend_scout', (l) => lines.push(l.msg));
    expect(run.status).toBe('success');
    expect(lines.length).toBeGreaterThan(3);
    expect((await repos.ideas.list()).length).toBe(before + 3);
    expect((await repos.activity.feed(1))[0].text).toMatch(/Trend Scout added 3 ideas/);
  });
});

describe('the Log', () => {
  it('numbers new experiments in order and sets endedAt on ending statuses', async () => {
    const before = await repos.experiments.list();
    const top = Math.max(...before.map((e) => e.number));
    const exp = await repos.experiments.create({ title: 'Test bet', pillarId: 'p_build', bet: 'Ship one thing in 7 days.', clockDays: 7 });
    expect(exp.number).toBe(top + 1);
    expect(exp.status).toBe('running');
    const failed = await repos.experiments.setStatus(exp.id, 'failed', 'It taught me something.');
    expect(failed.endedAt).toBeDefined();
    expect(failed.lesson).toBe('It taught me something.');
    expect((await repos.experiments.setStatus(exp.id, 'running')).endedAt).toBeUndefined();
  });

  it('puts the experiment number on new platform versions', async () => {
    const piece = (await repos.content.list()).find((c) => c.stage === 'editing' && c.versions.length === 0)!;
    await repos.content.moveStage(piece.id, 'repurposing');
    const after = await repos.content.get(piece.id);
    expect(after!.versions.length).toBeGreaterThan(0);
    expect(after!.versions.every((v) => /exp \d{3}/i.test(v.caption))).toBe(true);
  });
});
