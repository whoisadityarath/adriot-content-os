import { nanoid } from 'nanoid';
import type { ContentPiece, Owner, Platform, Stage } from '@/types';
import type { ContentRepo } from '../repository';
import { agentOwner, OWNER_ADITYA, STAGE_LABEL, STAGES } from '@/lib/constants';
import type { MockDb } from '@/mocks';
import { buildQA, emptyVersion, ownerForStage } from '@/mocks/content';
import { createRng } from '@/mocks/rng';
import { experimentDay, expCode } from '@/lib/experiments';
import { clone, delay, mutateDb, readDelay } from './store';

const stageIdx = (s: Stage) => STAGES.findIndex((x) => x.id === s);
const APPROVAL_IDX = stageIdx('awaiting_approval');

function find(db: MockDb, id: string): ContentPiece {
  const piece = db.content.find((c) => c.id === id);
  if (!piece) throw new Error('Content not found');
  return piece;
}

function log(db: MockDb, piece: ContentPiece, actor: Owner, text: string, toFeed = true) {
  const event = { id: nanoid(), actor, text, contentId: piece.id, createdAt: new Date().toISOString() };
  piece.activity.unshift(event);
  piece.updatedAt = event.createdAt;
  if (toFeed) db.feed.unshift({ ...event, text: `${text}: ${piece.title}` });
}

/** Tomorrow at 18:00 local time — the default slot when no time is chosen. */
function defaultSlot(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  d.setHours(18, 0, 0, 0);
  return d.toISOString();
}

function ensureVersions(db: MockDb, piece: ContentPiece) {
  if (piece.versions.length) return;
  const idea = db.ideas.find((i) => i.id === piece.ideaId);
  const platforms: Platform[] = idea?.platforms.length ? idea.platforms : ['instagram', 'linkedin'];
  const rng = createRng(Date.now());
  const exp = db.experiments.find((e) => e.id === piece.experimentId);
  const ctx = { formatId: piece.formatId, code: exp ? expCode(exp.number) : undefined, day: exp ? experimentDay(exp) : undefined };
  piece.versions = platforms.map((p) => emptyVersion(rng, p, piece.title, ctx));
  log(db, piece, agentOwner('repurposer'), `Repurposer created ${platforms.length} platform versions`);
}

function applyStage(db: MockDb, piece: ContentPiece, stage: Stage) {
  const to = stageIdx(stage);
  if (stage === 'scheduled' || stage === 'live') {
    if (!piece.approvedAt) throw new Error('Approve this piece before scheduling it.');
  }
  if (to >= stageIdx('repurposing')) ensureVersions(db, piece);
  if (to >= stageIdx('brand_qa') && !piece.qa) piece.qa = buildQA(createRng(Date.now()), Date.now());
  if (to < APPROVAL_IDX && stage !== 'archived') {
    piece.approvedAt = undefined;
    piece.versions.forEach((v) => (v.publishedAt ? null : (v.scheduledAt = undefined)));
  }
  if (stage === 'scheduled') piece.versions.forEach((v) => (v.scheduledAt ??= defaultSlot()));
  if (stage === 'live') {
    const now = new Date().toISOString();
    piece.versions.forEach((v) => {
      v.scheduledAt ??= now;
      v.publishedAt ??= now;
      v.metrics ??= { views: 0, likes: 0, comments: 0, shares: 0, updatedAt: now };
    });
  }
  if (stage === 'awaiting_approval') {
    db.notifications.unshift({ id: nanoid(), kind: 'approval_needed', text: `Ready for approval: ${piece.title}`, href: '/approvals', createdAt: new Date().toISOString(), read: false });
  }
  piece.stage = stage;
  piece.owner = ownerForStage(stage);
  log(db, piece, OWNER_ADITYA, `Moved to ${STAGE_LABEL[stage]}`);
}

const REGEN: Record<string, string> = {
  hook: '<h2>Hook</h2><p>This took 4 hours. It used to take 4 weeks. Here is the workflow.</p>',
  body: '<h2>Body</h2><p>Step one: start from the final frame. Step two: build the shots backwards. Step three: grade everything to match.</p>',
  cta: '<h2>CTA</h2><p>Save this and send it to the person on your team who still edits by hand.</p>',
};

export const mockContentRepo: ContentRepo = {
  async list() {
    const db = await readDelay();
    return clone(db.content).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  },

  async get(id) {
    const db = await readDelay();
    const piece = db.content.find((c) => c.id === id);
    return piece ? clone(piece) : undefined;
  },

  async update(id, patch) {
    await delay();
    return mutateDb((db) => {
      const piece = find(db, id);
      Object.assign(piece, patch, { updatedAt: new Date().toISOString() });
      return clone(piece);
    });
  },

  async moveStage(id, stage) {
    await delay();
    return mutateDb((db) => {
      const piece = find(db, id);
      if (piece.stage !== stage) applyStage(db, piece, stage);
      return clone(piece);
    });
  },

  async addComment(id, body) {
    await delay();
    mutateDb((db) => {
      const piece = find(db, id);
      piece.comments.push({ id: nanoid(), author: OWNER_ADITYA, body, createdAt: new Date().toISOString() });
    });
  },

  async saveScript(id, body) {
    await delay();
    mutateDb((db) => {
      const piece = find(db, id);
      piece.scriptVersions.push({ id: nanoid(), body, author: OWNER_ADITYA, createdAt: new Date().toISOString() });
      log(db, piece, OWNER_ADITYA, `Saved script v${piece.scriptVersions.length}`, false);
    });
  },

  async regenerateSection(id, section) {
    await delay();
    await delay();
    mutateDb((db) => {
      const piece = find(db, id);
      const current = piece.scriptVersions.at(-1)?.body ?? '';
      const parts = current.split(/(?=<h2>)/).filter(Boolean);
      const title = section === 'hook' ? 'Hook' : section === 'body' ? 'Body' : 'CTA';
      const i = parts.findIndex((p) => p.startsWith(`<h2>${title}</h2>`));
      if (i >= 0) parts[i] = REGEN[section];
      else parts.push(REGEN[section]);
      piece.scriptVersions.push({ id: nanoid(), body: parts.join(''), author: agentOwner('script_writer'), createdAt: new Date().toISOString() });
      log(db, piece, agentOwner('script_writer'), `Script Writer regenerated the ${title.toLowerCase()}`);
    });
  },

  async updateVersion(id, versionId, patch) {
    await delay();
    mutateDb((db) => {
      const piece = find(db, id);
      const v = piece.versions.find((x) => x.id === versionId);
      if (!v) throw new Error('Version not found');
      Object.assign(v, patch);
      piece.updatedAt = new Date().toISOString();
    });
  },

  async runQA(id) {
    await delay();
    await delay();
    return mutateDb((db) => {
      const piece = find(db, id);
      piece.qa = buildQA(createRng(Date.now()), Date.now());
      log(db, piece, agentOwner('brand_qa'), `Brand QA scored ${piece.qa.score}/100`);
      return clone(piece.qa);
    });
  },

  async approve(id) {
    await delay();
    mutateDb((db) => {
      const piece = find(db, id);
      if (stageIdx(piece.stage) < APPROVAL_IDX) applyStage(db, piece, 'awaiting_approval');
      piece.approvedAt = new Date().toISOString();
      piece.owner = OWNER_ADITYA;
      log(db, piece, OWNER_ADITYA, 'Aditya approved');
    });
  },

  async requestChanges(id, note) {
    await delay();
    mutateDb((db) => {
      const piece = find(db, id);
      piece.comments.push({ id: nanoid(), author: OWNER_ADITYA, body: `Changes requested: ${note}`, createdAt: new Date().toISOString() });
      applyStage(db, piece, 'editing');
    });
  },

  async schedule(id, at) {
    await delay();
    mutateDb((db) => {
      const piece = find(db, id);
      if (!piece.approvedAt) throw new Error('Approve this piece before scheduling it.');
      ensureVersions(db, piece);
      piece.versions.forEach((v) => {
        if (!v.publishedAt) v.scheduledAt = at;
      });
      if (piece.stage !== 'scheduled') applyStage(db, piece, 'scheduled');
    });
  },

  async rescheduleVersion(id, versionId, at) {
    await delay();
    mutateDb((db) => {
      const piece = find(db, id);
      if (!piece.approvedAt) throw new Error('Approve this piece before scheduling it.');
      const v = piece.versions.find((x) => x.id === versionId);
      if (!v) throw new Error('Version not found');
      if (v.publishedAt) throw new Error('This version is already live.');
      v.scheduledAt = at;
      if (piece.stage !== 'scheduled' && piece.stage !== 'live') applyStage(db, piece, 'scheduled');
      else log(db, piece, OWNER_ADITYA, 'Rescheduled a post');
    });
  },

  async unscheduleVersion(id, versionId) {
    await delay();
    mutateDb((db) => {
      const piece = find(db, id);
      const v = piece.versions.find((x) => x.id === versionId);
      if (!v || v.publishedAt) return;
      v.scheduledAt = undefined;
      if (piece.stage === 'scheduled' && !piece.versions.some((x) => x.scheduledAt)) {
        piece.stage = 'awaiting_approval';
        piece.owner = OWNER_ADITYA;
      }
      log(db, piece, OWNER_ADITYA, 'Unscheduled a post');
    });
  },

  async duplicate(id) {
    await delay();
    return mutateDb((db) => {
      const src = find(db, id);
      const now = new Date().toISOString();
      const copy: ContentPiece = {
        ...clone(src),
        id: `c_${nanoid(8)}`,
        title: `Copy of ${src.title}`,
        stage: 'scripting',
        owner: ownerForStage('scripting'),
        approvedAt: undefined,
        versions: src.versions.map((v) => ({ ...clone(v), id: nanoid(), scheduledAt: undefined, publishedAt: undefined, externalId: undefined, metrics: undefined })),
        comments: [],
        activity: [],
        createdAt: now,
        updatedAt: now,
      };
      db.content.unshift(copy);
      log(db, copy, OWNER_ADITYA, 'Duplicated');
      return clone(copy);
    });
  },

  async archive(id) {
    await delay();
    mutateDb((db) => applyStage(db, find(db, id), 'archived'));
  },
};
