import { nanoid } from 'nanoid';
import type { Experiment, ExperimentStatus } from '@/types';
import type { ExperimentsRepo } from '../repository';
import { OWNER_ADITYA } from '@/lib/constants';
import { expCode } from '@/lib/experiments';
import { clone, delay, mutateDb, readDelay } from './store';

const ENDING: ExperimentStatus[] = ['shipped', 'failed', 'killed'];

export const mockExperimentsRepo: ExperimentsRepo = {
  async list() {
    const db = await readDelay();
    return clone(db.experiments).sort((a, b) => b.number - a.number);
  },

  async create(input) {
    await delay();
    return mutateDb((db) => {
      const number = Math.max(0, ...db.experiments.map((e) => e.number)) + 1;
      const exp: Experiment = {
        id: `exp_${nanoid(8)}`,
        number,
        title: input.title,
        pillarId: input.pillarId,
        status: 'running',
        bet: input.bet,
        clockDays: input.clockDays,
        startedAt: new Date().toISOString(),
        scoreboard: { spent: 0, earned: 0 },
      };
      db.experiments.unshift(exp);
      db.feed.unshift({ id: nanoid(), actor: OWNER_ADITYA, text: `Started ${expCode(number)}: ${exp.title}`, createdAt: exp.startedAt });
      return clone(exp);
    });
  },

  async update(id, patch) {
    await delay();
    return mutateDb((db) => {
      const exp = db.experiments.find((e) => e.id === id);
      if (!exp) throw new Error('Experiment not found');
      Object.assign(exp, patch);
      return clone(exp);
    });
  },

  async setStatus(id, status, lesson) {
    await delay();
    return mutateDb((db) => {
      const exp = db.experiments.find((e) => e.id === id);
      if (!exp) throw new Error('Experiment not found');
      exp.status = status;
      if (lesson !== undefined) exp.lesson = lesson;
      exp.endedAt = ENDING.includes(status) ? (exp.endedAt ?? new Date().toISOString()) : undefined;
      db.feed.unshift({ id: nanoid(), actor: OWNER_ADITYA, text: `${expCode(exp.number)} is now ${status.toUpperCase()}: ${exp.title}`, createdAt: new Date().toISOString() });
      return clone(exp);
    });
  },
};
