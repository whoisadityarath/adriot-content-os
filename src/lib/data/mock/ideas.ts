import { nanoid } from 'nanoid';
import type { ContentPiece, Idea } from '@/types';
import type { ExpandedBrief, IdeasRepo } from '../repository';
import { OWNER_ADITYA } from '@/lib/constants';

import { ownerForStage } from '@/mocks/content';
import { clone, delay, mutateDb, readDb, readDelay } from './store';

export function newContentFromIdea(idea: Idea): ContentPiece {
  const now = new Date().toISOString();
  const id = `c_${nanoid(8)}`;
  return {
    id,
    ideaId: idea.id,
    title: idea.title,
    pillarId: idea.pillarId,
    experimentId: idea.experimentId,
    formatId: idea.formatId,
    stage: 'idea',
    owner: ownerForStage('idea'),
    health: 'on_track',
    thumbUrl: undefined,
    brief: {
      goal: 'Show how the experiment is going with one real number.',
      audience: '18–28 year olds in India and abroad who want to build something but don’t know which thing yet.',
      hookOptions: [...new Set([idea.hook ?? `${idea.title}.`, `${idea.title}. Here’s what happened.`, 'I tracked every rupee for 30 days.'])],
      keyPoints: ['Experiment tag in the first 3 seconds', 'One real number or receipt', 'One honest line about what didn’t work', ...(idea.notes ? [idea.notes] : [])],
    },
    scriptVersions: [],
    shotList: [],
    assetIds: [],
    versions: [],
    comments: [],
    activity: [{ id: nanoid(), actor: OWNER_ADITYA, text: 'Promoted from Idea Bank', contentId: id, createdAt: now }],
    createdAt: now,
    updatedAt: now,
  };
}

export const mockIdeasRepo: IdeasRepo = {
  async list() {
    const db = await readDelay();
    return clone(db.ideas).sort((a, b) => b.score.total - a.score.total);
  },

  async signals() {
    const db = await readDelay();
    return clone(db.signals);
  },

  async create(input) {
    await delay();
    const brand = 60 + Math.round(Math.random() * 30);
    const idea: Idea = {
      id: `idea_${nanoid(8)}`,
      title: input.title,
      notes: input.notes,
      pillarId: input.pillarId ?? readDb().brand.identity.pillars[0]?.id ?? '',
      experimentId: input.experimentId,
      source: 'aditya',
      platforms: input.platforms?.length ? input.platforms : ['instagram'],
      score: { total: Math.round(50 * 0.4 + brand * 0.35 + 50 * 0.25), trend: 50, brand, history: 50 },
      effort: 'M',
      status: 'new',
      signalIds: [],
      createdAt: new Date().toISOString(),
    };
    mutateDb((db) => {
      db.ideas.unshift(idea);
      db.feed.unshift({ id: nanoid(), actor: OWNER_ADITYA, text: `Aditya added an idea: ${idea.title}`, ideaId: idea.id, createdAt: idea.createdAt });
    });
    return clone(idea);
  },

  async update(id, patch) {
    await delay();
    return mutateDb((db) => {
      const idea = db.ideas.find((i) => i.id === id);
      if (!idea) throw new Error('Idea not found');
      Object.assign(idea, patch);
      return clone(idea);
    });
  },

  async archive(id) {
    await delay();
    mutateDb((db) => {
      const idea = db.ideas.find((i) => i.id === id);
      if (idea) idea.status = 'archived';
    });
  },

  async promote(id) {
    await delay();
    return mutateDb((db) => {
      const idea = db.ideas.find((i) => i.id === id);
      if (!idea) throw new Error('Idea not found');
      idea.status = 'promoted';
      const piece = newContentFromIdea(idea);
      db.content.unshift(piece);
      db.feed.unshift({ id: nanoid(), actor: OWNER_ADITYA, text: `Promoted to pipeline: ${idea.title}`, contentId: piece.id, createdAt: piece.createdAt });
      return clone(piece);
    });
  },

  async expand(id): Promise<ExpandedBrief> {
    await delay();
    await delay();
    const db = await readDelay();
    const idea = db.ideas.find((i) => i.id === id);
    if (!idea) throw new Error('Idea not found');
    // Use the workspace's own formats; fall back to a generic structure.
    const format = db.brand.formats.find((f) => f.id === idea.formatId) ?? db.brand.formats[0];
    const structure = format?.structure ?? ['Hook', 'Stakes', 'Three beats', 'Result', 'Lesson'];
    return {
      ideaId: id,
      angle: `What changed, what is at stake and what number proves it, for "${idea.title}". ${format?.recipe ?? ''}`.trim(),
      outline: structure.map((s) => `${s}: one real moment, one real number`),
      hooks: [idea.hook ?? `${idea.title}.`, `${idea.title}. Here’s what happened.`, 'I tracked every rupee for 30 days.'],
      suggestedFormat: format?.name ?? 'No formats yet: add them in Brand Brain',
      platforms: idea.platforms,
    };
  },
};
