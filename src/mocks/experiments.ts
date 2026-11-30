// The Log: numbered experiments. Every idea and content piece points at one.
import type { Experiment } from '@/types';
import { DAY, iso } from './rng';

type Row = [number, string, string, Experiment['status'], string, number, number, number, number | undefined, string | undefined, number | undefined, string | undefined];

// [number, title, pillarId, status, bet, startedDaysAgo, spent ₹, earned ₹, count, countLabel, clockDays, lesson]
const ROWS: Row[] = [
  [19, 'Run the family distribution for a week', 'p_ground', 'shipped', 'Take over daily operations for 7 days: orders, retailers, trucks. Goal: no missed delivery.', 64, 0, 0, 11, 'retailers visited', 7, 'The ledger is slower than an app and nobody loses it.'],
  [21, 'Pitch 20 brands in 14 days', 'p_business', 'shipped', 'Pitch 20 brands for Social Alchemy Lab in 14 days with a ₹5,000 budget. Win at least 2.', 55, 3500, 110000, 3, 'clients won', 14, 'Specific beats clever. The 3 wins all came from pitches with one real number.'],
  [22, 'Make an AI film for an international award', 'p_make', 'shipped', 'Write, generate and edit a 3-minute AI film in 21 days for under ₹20,000.', 50, 18000, 0, 1, 'film submitted', 21, 'AI is fast at shots and slow at story. The story took 14 of the 21 days.'],
  [23, 'Digitise the godown in 30 days', 'p_ground', 'failed', 'Move 40 retailers from phone orders to an app in 30 days.', 46, 26000, 0, 4, 'retailers onboarded', 30, 'Retailers trust the delivery boy, not the app.'],
  [24, 'Work from 3 cities in 10 days', 'p_roam', 'shipped', 'Run the studio from Bhubaneswar, Kolkata and Bengaluru in 10 days without missing a client deadline.', 40, 22000, 38000, 3, 'cities', 10, 'Bhubaneswar is not behind. It is just quieter.'],
  [25, 'Street questions in Bhubaneswar', 'p_roam', 'paused', 'Ask 100 people at local markets about their business or dream.', 33, 1200, 0, 46, 'people asked', undefined, undefined],
  [26, 'Ship 3 apps in 30 days without code', 'p_build', 'killed', 'Launch 3 apps built only by directing AI agents. Goal: 500 users.', 30, 9800, 1450, 212, 'users', 30, 'Three half-apps are worth less than one finished one.'],
  [27, 'Post every day for 60 days', 'p_think', 'failed', 'One piece of content a day on every platform for 60 days.', 28, 0, 0, 23, 'days posted', 60, 'I stopped on day 24. The burnout came from editing, not ideas.'],
  [28, 'Decide on an MBA in 30 days', 'p_think', 'running', 'Talk to 10 people, run the numbers and decide on an MBA by the end of the month.', 12, 4500, 0, 6, 'calls done', 30, undefined],
  [29, 'Price an AI project at ₹1 lakh', 'p_business', 'running', 'Close one AI production project at ₹1,00,000 or more without discounting.', 18, 2000, 60000, 1, 'proposals sent', 45, undefined],
  [30, 'Run my content OS with 8 AI agents', 'p_build', 'running', 'Let 8 agents run the content pipeline for 90 days. I only film, approve and schedule.', 9, 3800, 0, 25, 'pieces in the pipeline', 90, undefined],
  [31, 'Give AI agents my agency for 30 days', 'p_build', 'running', 'Agents write every client draft for 30 days. I only review. Track hours saved and client picks.', 4, 6200, 42000, 40, 'hooks written', 30, undefined],
];

export function buildExperiments(now: number): Experiment[] {
  return ROWS.map(([number, title, pillarId, status, bet, ago, spent, earned, count, countLabel, clockDays, lesson]) => {
    const startedAt = now - ago * DAY;
    const ended = status !== 'running' && status !== 'paused';
    return {
      id: `exp_${number}`,
      number,
      title,
      pillarId,
      status,
      bet,
      clockDays,
      startedAt: iso(startedAt),
      endedAt: ended ? iso(startedAt + Math.min(clockDays ?? 30, ago - 2) * DAY) : undefined,
      scoreboard: { spent, earned, count, countLabel },
      lesson,
    };
  });
}
