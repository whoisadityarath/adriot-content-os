// Pillars and content formats from the Adriot Brand Guidelines (Nov 30, 2026), §1 and §7–10.
import type { EditMode, Pillar, Platform, Shot, VideoFormat } from '@/types';

export const PILLARS: Pillar[] = [
  { id: 'p_build', name: 'BUILD', description: 'Apps, AI agents, the content OS, product experiments.' },
  { id: 'p_business', name: 'BUSINESS', description: 'Social Alchemy Lab, clients, pitches, pricing, money lessons.' },
  { id: 'p_ground', name: 'GROUND', description: 'The family distribution business: brands, retailers, logistics, sales systems.' },
  { id: 'p_make', name: 'MAKE', description: 'AI films, client shoots, behind-the-scenes craft.' },
  { id: 'p_roam', name: 'ROAM', description: 'Travel, cities, the people I meet.' },
  { id: 'p_think', name: 'THINK', description: 'Figuring out life: MBA plans, decisions, failure, being 23. Connects the others.' },
];

const ALL: Platform[] = ['youtube', 'instagram', 'linkedin', 'x'];

/** The 12-minute YouTube episode (§7). */
const EPISODE_SHOTS: Shot[] = [
  { n: 1, description: 'Hook: the most dramatic moment or the result question. Experiment tag appears.', framing: 'A-cam close', broll: 'Strongest visual', durationSec: 30 },
  { n: 2, description: 'The bet: goal, rules, stakes, clock. Scoreboard appears.', framing: 'A-cam eye level', broll: 'Scoreboard card', durationSec: 60 },
  { n: 3, description: 'Start: first attempts, naive plan, early wins (Fast mode).', framing: 'Handheld', broll: 'Laptop over the shoulder', durationSec: 150 },
  { n: 4, description: 'Re-hook: a new problem or twist.', framing: 'A-cam close', durationSec: 30 },
  { n: 5, description: 'Struggle: setbacks, clients, family moments, real numbers (Ground mode).', framing: 'Documentary wide', broll: 'Godown wide shot, retailer counters', durationSec: 240 },
  { n: 6, description: 'Re-hook: scoreboard update. Can you still make it?', framing: 'Scoreboard card', durationSec: 30 },
  { n: 7, description: 'Result: the honest outcome.', framing: 'A-cam eye level', broll: 'Receipts on Bone cards', durationSec: 120 },
  { n: 8, description: 'The Still: one reflection on being in your 20s. Music drops.', framing: 'Locked-off, desk at night', durationSec: 60 },
  { n: 9, description: 'Next: tease the next experiment. Tag changes to SHIPPED or FAILED. End screen.', framing: 'A-cam', durationSec: 30 },
];
const EPISODE = ['Hook', 'The bet', 'Start', 'Re-hook', 'Struggle', 'Re-hook', 'Result', 'The Still', 'Next'];

/** The 60-second reel (§8). */
const REEL_SHOTS: Shot[] = [
  { n: 1, description: 'Hook: start mid-action plus a text hook on screen', framing: 'Close', durationSec: 2 },
  { n: 2, description: 'Experiment tag and one line on what is at risk', framing: 'A-cam', broll: 'Tag + sound sting', durationSec: 3 },
  { n: 3, description: 'Story: three beats max, a cut every 1.5–3 s, captions throughout', framing: 'Mixed', broll: 'Real work B-roll', durationSec: 40 },
  { n: 4, description: 'Lesson: one sentence, often in Instrument Serif on screen', framing: 'A-cam close', durationSec: 10 },
  { n: 5, description: 'Loop back to the start, or a comment keyword for the DM funnel', framing: 'A-cam', durationSec: 5 },
];
const REEL = ['Hook (0–2s)', 'Tag + stakes (2–5s)', 'Story, 3 beats (5–45s)', 'Lesson (45–55s)', 'Loop or CTA (55–60s)'];
const LI_POST = ['Hook (under 12 words)', 'Re-hook (1 line)', 'Story (4–8 short lines)', 'Lesson (2–4 lines or 3 points)', 'Close: one honest line or a real question'];

type F = [id: string, name: string, platforms: Platform[], length: [number, number], mode: EditMode | undefined, structure: string[], recipe: string, studied: string, example: string, notes: string, shots?: Shot[]];

const f = ([id, name, platforms, lengthSec, editMode, structure, recipe, studied, example, editingNotes, shots = []]: F): VideoFormat => ({
  id, name, platforms, lengthSec, editMode, structure, recipe, studied, example, editingNotes, shotListTemplate: shots,
});

export const FORMATS: VideoFormat[] = [
  // YouTube, 10–15 minutes. One experiment told as a story. Source for everything else.
  f(['f_experiment', 'The Experiment', ALL, [600, 900], 'fast', EPISODE, 'Goal + rules + budget + deadline, a scoreboard on screen, honest ending.', 'Ryan Trahan, Michelle Khare, Noah Kagan', 'I gave AI agents my agency for 30 days', 'Fast to open, Ground in the middle, one Still near the end. Something new every 60–90 s. Chapters named like log entries: 01 · THE BET.', EPISODE_SHOTS]),
  f(['f_ground_truth', 'Ground Truth', ALL, [600, 900], 'ground', EPISODE, 'A week inside the distribution business, with real orders, retailers and margins.', 'Codie Sanchez', "I ran my family's FMCG distribution for a week", 'Documentary feel, natural sound, wide establishing shots. Treat the family business with respect.', EPISODE_SHOTS]),
  f(['f_the_build', 'The Build', ALL, [600, 900], 'fast', EPISODE, 'Idea to launch of one app without coding; screen recordings on Bone cards.', 'Pieter Levels, Danny Postma, Jeff Su', "I built an app with zero coding. Here's what happened", 'Screen recordings on a Bone card with a thin Ink border; never grade them. Public numbers on every app.', EPISODE_SHOTS]),
  f(['f_behind_make', 'Behind the Make', ALL, [600, 900], 'ground', EPISODE, 'How a client shoot or AI film was made: tools, mistakes, cost.', 'Peter McKinnon, Colin and Samir', 'How I made an AI film for an international award', 'B-roll as an art form. Name every tool and its cost. Client permission before naming a client.', EPISODE_SHOTS]),
  f(['f_monthly', 'Monthly Report', ALL, [600, 900], 'ground', ['Hook: the month in one number', 'Experiment by experiment: scoreboard, wins, losses, ₹', 'What I killed', 'The Still', "Next month's bets"], 'Every running experiment, scoreboard by scoreboard: wins, losses, ₹. The anchor format.', 'Noah Kagan, Nischa', 'Everything I tried in November', 'Same structure every month so it is easy to make. One scoreboard card per experiment.']),
  f(['f_still_yt', 'The Still', ['youtube', 'instagram'], [480, 720], 'still', ['Desk at night', 'One big life question', 'What I believed', 'What changed', 'Where I am now'], 'Calm, locked camera, one big life question.', "Matt D'Avella, Dan Koe", 'What I got wrong at 23', 'Locked-off camera, empty space, 6–12 s shots, music drops out.']),

  // Instagram reels, 45–60 seconds. One moment from one experiment.
  f(['f_take', 'Talking-head take', ['instagram', 'youtube'], [45, 60], 'fast', REEL, 'One opinion from the ground, direct to camera, captions, a single B-roll insert.', 'Varun Mayya, Ankur Warikoo', 'This boring business taught me more than any course', 'Clean, high-trust talking head. Captions 2–4 words a line, one key word in orange.', REEL_SHOTS]),
  f(['f_day', 'Day in many lives', ['instagram', 'youtube'], [45, 60], 'fast', REEL, 'Godown morning, client shoot afternoon, app build at night; Fast-mode montage with voiceover.', 'Casey Neistat, Gary Vaynerchuk', 'Godown, shoot, app build: one day', 'Montage pacing, open on a strong visual, real sound under the voice.', REEL_SHOTS]),
  f(['f_receipts', 'Receipts', ['instagram', 'youtube', 'linkedin'], [45, 60], 'fast', REEL, 'One number on screen first, then the story behind it.', 'Noah Kagan, Codie Sanchez', 'My family business vs my AI business: which makes more?', 'The number goes on screen in JetBrains Mono in the first second. Real numbers only.', REEL_SHOTS]),
  f(['f_agent_cam', 'Agent cam', ['instagram', 'youtube', 'x'], [45, 60], 'fast', REEL, 'Screen recording of AI agents working, your voiceover, zooms on Bone cards.', 'Varun Mayya, Jeff Su', 'My content OS runs on 8 AI agents', 'Clean screen-capture zooms. Laptop over the shoulder shot to open.', REEL_SHOTS]),
  f(['f_clip', 'Clip from YouTube', ['instagram', 'youtube', 'linkedin'], [45, 60], 'fast', REEL, 'The strongest 45 s of the episode, re-cut for vertical with a new hook.', 'Raj Shamani, Steven Bartlett', 'The moment the experiment broke', 'Re-cut for vertical: face in the upper third, redo captions. Never just crop.', REEL_SHOTS]),
  f(['f_still_reel', 'The Still (reel)', ['instagram'], [25, 35], 'still', ['Locked-off shot', 'One honest thought', 'Instrument Serif line on screen'], '30 s, locked camera, one honest thought, Instrument Serif line on screen.', 'Dan Koe, Nischa', 'Experiment 27 failed. Here is why', 'Music drops out. One line on screen in Instrument Serif italic.']),
  f(['f_street', 'Street questions', ['instagram', 'youtube'], [45, 60], 'ground', REEL, 'Ask people in Bhubaneswar about their businesses or dreams.', 'Simon Squibb', 'I asked Bhubaneswar shop owners about their dreams', 'Street-level conversations. Strangers become characters. Ask before filming.', REEL_SHOTS]),
  f(['f_carousel', 'Carousel', ['instagram', 'linkedin'], [0, 0], undefined, ['Slide 1: hook + experiment tag', 'Scoreboard slide', 'One lesson per slide', 'Last slide: honest line + next experiment'], 'Instagram: 6–8 slides, scoreboard plus lessons, on Ink or Bone. LinkedIn PDF: 6–10 Bone slides, Ink text.', 'Sahil Bloom, Matt Gray, Chris Donnelly, Ruben Hassid', '30 days of AI agents: the scoreboard', '4:5. One orange word per slide. Alternate Ink and Bone covers so the grid reads as a pattern.']),

  // X: the live log.
  f(['f_x_log', 'Log update', ['x'], [0, 0], undefined, ['exp 027 · day 9', 'What happened', 'One number'], 'exp 027 · day 9 + what happened + one number.', 'Pieter Levels, Marc Lou', 'exp 031 · day 4 my AI agents wrote 40 hooks', 'Lowercase is fine. Numbers in digits. At most one emoji.']),
  f(['f_x_receipt', 'Receipt', ['x', 'linkedin'], [0, 0], undefined, ['Screenshot', 'One line on what it means'], 'Screenshot (dashboard, analytics, orders) + one line on what it means.', 'Pieter Levels, Danny Postma', 'Agency revenue, month 1 to month 6', 'Real screenshots only. Blur client names unless they agreed.']),
  f(['f_x_ground', 'Ground observation', ['x', 'linkedin'], [0, 0], undefined, ['One sharp line from the distribution side'], 'One sharp line about Indian business from the distribution side.', 'Kunal Shah', 'Getting paid on time: ledger vs invoices', 'One idea. No link in the post; links go in a reply.']),
  f(['f_x_thread', 'Framework thread', ['x'], [0, 0], undefined, ['Hook', 'Named idea', '5–10 posts', 'Honest close'], 'Named idea + 5–10 posts.', 'Sahil Bloom', 'Being 23 and running 7 things at once', '5–10 posts is the sweet spot for completion.']),
  f(['f_x_article', 'X article', ['x'], [0, 0], undefined, ['Hook', 'The bet', 'What happened', 'Result', 'Lesson'], 'The written version of a YouTube episode.', 'Dan Koe', 'Why I log every experiment in public', 'Same story as the episode, new hook.']),
  f(['f_x_either', 'Either/or question', ['x'], [0, 0], undefined, ['Building X', 'A or B?'], '"Building X. A or B?" Two-option questions draw more replies.', 'Greg Isenberg, Shaan Puri', 'Agency or product? Building both. A or B?', 'Real question, real decision. Not engagement bait.']),
  f(['f_x_oneliner', 'One-liner', ['x'], [0, 0], undefined, ['One compressed lesson'], 'A compressed lesson from an experiment.', 'Naval, George Mack', 'What AI still cannot do on a film set', 'One line. No hashtags.']),

  // LinkedIn: the founder's notebook.
  f(['f_li_story', 'Story-lesson post', ['linkedin'], [0, 0], undefined, LI_POST, 'A real moment, what happened, one lesson. 120–200 words.', 'Justin Welsh', 'We lost a client over one WhatsApp message', 'One or two sentences per paragraph. Zero to two hashtags. Links in the comments.']),
  f(['f_li_framework', 'Framework post', ['linkedin'], [0, 0], undefined, ['Name the system', '3–5 numbered parts', 'Honest close'], 'Name the system (e.g. "my content OS"), then 3–5 numbered parts.', 'Sahil Bloom, Matt Gray', 'The 5-step system behind my content OS', 'About 130 words. No hashtags needed.']),
  f(['f_li_deal', 'Deal or numbers breakdown', ['linkedin', 'x'], [0, 0], undefined, ['The deal', 'The numbers', 'The reasoning', 'Lesson'], 'A distribution or agency deal with the numbers and the reasoning.', 'Codie Sanchez', 'How I priced my first ₹1 lakh AI project', 'Open with the specific deal. Numbers in digits.']),
  f(['f_li_case', 'Case study', ['linkedin'], [0, 0], undefined, ['Brief', 'Process', 'Result', 'Lesson'], 'A Social Alchemy Lab project: brief, process, result (client permission first).', 'Amelia Sordell', 'Brief to delivery in 6 days', 'Credit the team of five and the client.']),
  f(['f_li_milestone', 'Milestone post', ['linkedin', 'x'], [0, 0], undefined, ['The milestone', 'The real numbers', 'The mistakes behind it'], 'A milestone with real numbers and the mistakes behind it.', 'Shubhangi Madan Vatsa', '100 days of the Log', 'Never "Excited to announce".']),
  f(['f_li_data', 'Data post', ['linkedin'], [0, 0], undefined, ['The question', 'Your own numbers', 'What they say', 'What I will change'], 'Your own numbers from the content OS or sales system.', 'Richard van der Blom', 'What 30 days of retailer visits taught me', 'Show the chart. Your data, not industry stats.']),
];
