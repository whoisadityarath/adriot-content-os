// The Brand Brain, filled from the Adriot Brand Guidelines (Nov 30, 2026).
// Every agent reads this. Aditya edits it in the app; edits bump the version.
import type { BrandBrain, BrandVersion } from '@/types';
import { FORMATS, PILLARS } from './brand';
import { CREATORS } from './creators';
import { DAY, iso } from './rng';

export const ADRIOT_TEST = [
  'Does it have an experiment number and a pillar tag?',
  'Is there one real number or receipt?',
  'Only Ink, Bone and one orange highlight?',
  'Would you recognise it as mine with my face and name covered?',
  'Is it honest about what didn’t work?',
];

const section = (id: string, title: string, body: string) => ({ id, title, body });

export function buildBrandBrain(now: number): BrandBrain {
  return {
    version: 'v1.0',
    updatedAt: iso(now - 3600_000),
    placeholder: false,
    identity: {
      mission:
        '<p>Adriot is me: a 23-year-old in Bhubaneswar trying everything in my 20s and logging it in public. That includes apps, an AI studio, my family’s distribution business, client shoots and travel, with real numbers and honest results.</p><p>It is a personal brand, so there is no logo. My face, my voice, three colours and three fonts are the brand.</p>',
      positioning:
        '<p><em>I’m trying everything in my 20s so you can see what actually works.</em></p><h3>What makes Adriot different</h3><ul><li><strong>Old economy plus new economy.</strong> An FMCG distribution business (godowns, retailers, trucks) running next to an AI creative studio and app builds.</li><li><strong>Tier-2 India.</strong> Bhubaneswar, not Mumbai or Bangalore. The city shows up in the content.</li><li><strong>Mission controller, not coder.</strong> I direct AI agents instead of writing code, which is where most of my audience wants to go.</li></ul>',
      audience:
        '<p>18–28 year olds in India and abroad who want to build something but don’t know which thing yet.</p><p>Second: founders and brands who might hire Social Alchemy Lab.</p>',
      pillars: PILLARS,
      avoid: [
        'Faked, rounded-up or inflated numbers',
        'Mocking "old" business or sharing family conflict',
        'Naming a client without permission',
        'Talking badly about past clients',
        'AI that fakes results, people or places',
        'Pretending to be somewhere other than Bhubaneswar',
        'Random content with no link to an experiment',
      ],
      contentSystem:
        '<p>Every piece of content is a numbered <strong>experiment</strong> with a status. Example tag: <code>EXP 027 · GROUND · RUNNING</code>.</p><p>Status words: RUNNING, SHIPPED, FAILED, PAUSED, KILLED. Over time the numbers become recognisable, and people follow to see how experiments end.</p><p>THINK connects the others. Every BUILD or BUSINESS piece ends with one honest line about what it taught me about life.</p>',
    },
    voice: {
      sliders: [
        { id: 'curious', left: 'Certain', right: 'Curious', value: 85 },
        { id: 'receipts', left: 'Claims', right: 'Receipts', value: 95 },
        { id: 'energy', left: 'Calm', right: 'Energetic', value: 70 },
        { id: 'rooted', left: 'Global', right: 'Rooted', value: 60 },
      ],
      dos: [
        'Number every experiment and show its status',
        'Show real numbers, including losses',
        'Share failures as often as wins',
        'Let Bhubaneswar show',
        'Say "I’m figuring this out"',
        'Open with a specific moment or number',
        'Short sentences, plain words',
        'One idea per post',
        'Draft with AI, rewrite in my voice',
        'Reply to other builders with real thoughts',
      ],
      donts: [
        'Hey guys, welcome back',
        'Excited to announce',
        'Unpopular opinion',
        'synergy',
        'leverage',
        'thrilled',
        'Agree?',
        'Comment YES',
        'Talking like a guru with all the answers',
        'Cramming three lessons into one post',
      ],
      examples:
        '<p><strong>Personality:</strong> curious over certain · receipts over claims · energetic but clear · rooted and global.</p><h3>X</h3><p>exp 031 · day 4 my AI agents wrote 40 hooks for a client. the client picked the one I wrote at 2am. still figuring out where the line is.</p><p>my family’s distribution business and my AI agency have the same problem: getting paid on time. one uses a ledger. one uses invoices. both use patience.</p><h3>Reel hooks</h3><ul><li>I’m 23 and I run 7 businesses. Here’s what nobody tells you about distribution.</li><li>This boring business taught me more than any course.</li><li>Experiment 27 failed. Here’s why.</li><li>My family’s business vs my AI business: which one makes more?</li></ul><h3>LinkedIn hook</h3><p>We lost a client over one WhatsApp message.</p>',
    },
    visual: {
      palette: [
        { name: 'Ink', hex: '#111014', role: 'Primary · ~60% · backgrounds, thumbnails, text on Bone' },
        { name: 'Bone', hex: '#F3EEE4', role: 'Secondary · ~30% · text on Ink, cards, carousel slides' },
        { name: 'Signal Orange', hex: '#E8492A', role: 'Signature · ~10% · one word, a tag, an underline' },
      ],
      fonts: [
        'Space Grotesk Bold 700 / Medium 500: headlines, thumbnails, captions',
        'Instrument Serif Italic: one reflect line per piece',
        'JetBrains Mono Medium 500: experiment tags, numbers, dates',
      ],
      logoNotes: 'No logo, icon or mascot. "Adriot" in Space Grotesk Bold wherever a name is needed (end cards, banners, watermark).',
      colorRules:
        '<ol><li><strong>One base per piece:</strong> Ink background with Bone text, or Bone with Ink. Never split a frame half and half.</li><li><strong>Orange once per frame</strong>, twice at most. One word, one tag or one line.</li><li><strong>Orange is never a full background.</strong></li><li><strong>No new colours.</strong> No gradients, no neon, no extra accent per pillar.</li><li><strong>Muted text</strong> is Bone or Ink at 60% opacity, not a new grey.</li></ol><p>Split: Ink ~60% · Bone ~30% · Orange ~10%. Contrast: Bone/Ink 16.4:1 (any size), Orange on Ink 4.9:1, Orange on Bone 3.4:1 (large headline words only).</p>',
      typeRules:
        '<ol><li><strong>Signature pairing:</strong> Space Grotesk headline plus one Instrument Serif italic phrase. <strong>I RAN 7 BUSINESSES AT 23</strong> <em>and almost quit.</em></li><li><strong>Case:</strong> UPPERCASE on thumbnails and covers; sentence case everywhere else.</li><li><strong>Vertical video (1080×1920):</strong> title 96–120 px, captions 64–72 px, tags 36–40 px.</li><li><strong>Mono means real data.</strong> Only real numbers (₹, users, days) go in JetBrains Mono.</li><li><strong>Max three fonts in a frame</strong>; captions count as one.</li></ol><p>Signature elements: the name in text, the experiment tag (rounded box, mono, status word in orange) and a hand-drawn orange underline under the key word.</p>',
      thumbnailRules:
        '<ol><li>My face with a real expression on one side.</li><li>One object that tells the story: a delivery crate, a laptop, an invoice.</li><li>Three to four words in Space Grotesk Bold, one word in Signal Orange.</li><li>Ink or Bone background only. Check it still reads at 200 px wide.</li></ol><p>Covers and carousels: 4:5. Alternate Ink and Bone covers so the grid reads as a pattern.</p>',
      captionStyle:
        '<p>Burned-in captions: Space Grotesk Bold, 2–4 words a line, Bone with a soft Ink shadow, the one key word in Signal Orange. Keep them in the middle third, clear of the platform buttons.</p><p>Post captions (Instagram): first line restates the hook in new words; 3–6 short lines of story; one keyword CTA; 3–5 specific hashtags.</p>',
    },
    inspirations: CREATORS,
    formats: FORMATS,
    editingGuide: {
      sections: [
        section('feel', 'The feel', '<p>A <strong>cinematic field journal</strong>: real footage from godowns, client shoots and laptops, held together by clean Ink-and-Bone graphics, moving fast and slowing down for honest moments.</p>'),
        section('modes', 'Three edit modes', '<ul><li><strong>Fast</strong> (BUILD, BUSINESS, launches): handheld, quick cuts, sound effects, zooms. Shots 1.5–3 s.</li><li><strong>Ground</strong> (GROUND, ROAM, MAKE): documentary, natural sound, wide establishing shots. Shots 3–6 s.</li><li><strong>Still</strong> (THINK, failures, big decisions): locked-off camera, empty space, music drops out. Shots 6–12 s.</li></ul><p>A 12-minute video moves through all three: Fast to open, Ground in the middle, one Still moment near the end.</p>'),
        section('graphics', 'Graphics', '<ul><li><strong>Cards:</strong> Bone rectangles with a thin Ink border for numbers, screenshots and lists. Slight rounded corners, no shadows or glow.</li><li><strong>Hand-drawn marks:</strong> orange circles, arrows and underlines drawn on frame. Simple on purpose.</li><li><strong>Scoreboard:</strong> a Mono card in a top corner tracking the experiment (₹ spent, ₹ earned, day count, users). Appears early, updates at each chapter.</li><li><strong>Experiment tag:</strong> in the first 3 seconds of every video and reel.</li></ul>'),
        section('camera', 'Camera and sound', '<ul><li><strong>A-cam:</strong> eye-level talking head, Ink-toned or real-location background, key light at 45°, one warm practical light behind.</li><li><strong>B-cam / phone:</strong> hands, laptop, delivery trucks, retailer counters, AI tools working.</li><li><strong>Recurring shots:</strong> laptop over the shoulder (agents running), the godown wide shot, the "desk at night" shot that opens THINK pieces.</li><li><strong>Sound:</strong> one short sting whenever the experiment tag appears; real market and traffic sound kept under the voice.</li></ul>'),
        section('grade', 'Colour grade and set', '<ul><li><strong>Grade:</strong> warm and natural. Slightly lifted blacks, warm highlights, protected skin tones, saturation pulled down a touch so on-screen orange stays the brightest colour.</li><li><strong>Wardrobe and set:</strong> black, off-white or neutral tones. One orange object in the main set (a mug, a notebook, a lamp).</li><li><strong>Screen recordings:</strong> on a Bone card with a thin Ink border; don’t grade them.</li></ul>'),
        section('subtitles', 'Captions', '<p>Captions on every reel. 2–4 words a line, Bone with a soft Ink shadow, one key word in orange. Never cover the face or platform buttons.</p>'),
        section('youtube', 'YouTube rules', '<ul><li>Something new every 60–90 seconds: a question, a number or a change of place.</li><li>State stakes in rupees or days, never vaguely.</li><li>Chapters named like log entries: <code>01 · THE BET</code>, <code>02 · DAY 3</code>.</li><li>Titles: 50–60 characters, one true number, no all-caps. Patterns: <em>I [did hard thing] for [time]</em>, <em>What [N] days of [X] taught me</em>, <em>I tried to [goal] from Bhubaneswar</em>.</li></ul>'),
        section('ai', 'AI visuals', '<p>Use AI for metaphors, recreations and maps, never to fake results. Label it when it matters. Add all text in post so the fonts stay on-brand.</p>'),
      ],
      referenceClips: [],
    },
    playbook: {
      process: [
        section('capture', '1. Capture', '<p>Log raw moments daily: voice notes, screenshots, numbers, phone clips. Every running experiment gets a folder.</p>'),
        section('pick', '2. Pick the story', '<p>What changed, what’s at stake, what number proves it? No change, no stakes, no number = not ready yet.</p>'),
        section('package', '3. Package first', '<p>Write the title, thumbnail idea and first-line hook before anything else. If you can’t write a hook you’d click, change the angle.</p>'),
        section('outline', '4. Outline', '<p>A beat sheet, not a word-for-word script: hook, stakes, three beats, result, lesson. Speak naturally on camera.</p>'),
        section('shoot', '5. Shoot', '<p>A-cam talking head plus B-roll of the real work. Shoot the experiment tag moment and one Still moment every time.</p>'),
        section('edit', '6. Edit and check', '<p>Edit in the three modes, then run the Adriot test before publishing.</p>'),
      ],
      platforms: [
        { platform: 'youtube', job: 'Tells the journey', rules: '<p>10–15 minutes. One experiment told as a story: a goal, stakes, a clock, setbacks and an honest result. The Monthly Report is the anchor format.</p>' },
        { platform: 'instagram', job: 'Shows one moment', rules: '<p>Reels of 45–60 seconds: one moment from one experiment, a hook in the first second and one takeaway. Make reels people want to send to a friend. Stories: unpolished behind-the-scenes and polls ("Which experiment next?").</p>' },
        { platform: 'linkedin', job: 'Draws the business lesson', rules: '<p>The founder’s notebook, written for founders and brands who might hire Social Alchemy Lab. Personal stories as text posts, frameworks as PDF carousels. One or two sentences per paragraph, zero to two hashtags, links in the comments. Fewer jokes, more specifics. Credit the team of five and clients.</p><p><strong>Headline:</strong> Founder, Social Alchemy Lab · AI creative studio · Building in public from Bhubaneswar.</p>' },
        { platform: 'x', job: 'Shares the raw number', rules: '<p>The live log: short, numbers-first updates from every experiment, plus a bigger written piece now and then. Casual lowercase is fine; clarity is not optional. Numbers in digits (₹42,000, 11 retailers, day 9). At most one emoji. Links go in a reply. Replying well to other builders is half the work.</p>' },
      ],
      repurposing: [
        { output: 'Reels / Shorts', count: '4–5', how: 'One beat each: hook moment, biggest setback, result, the Still moment' },
        { output: 'Carousel', count: '1', how: 'Scoreboard plus lessons as 6–8 slides (Instagram and LinkedIn)' },
        { output: 'LinkedIn posts', count: '2', how: 'One lesson post, one behind-the-scenes post' },
        { output: 'X thread or article', count: '1', how: 'The whole story in writing' },
        { output: 'X log posts', count: '4–5', how: 'Single numbers and observations from the episode' },
      ],
      adriotTest: ADRIOT_TEST,
    },
  };
}

export function buildBrandHistory(now: number): BrandVersion[] {
  return [
    { version: 'v1.0', updatedAt: iso(now - 3600_000), note: 'Applied Adriot Brand Guidelines (Nov 30, 2026)' },
    { version: 'v0.3', updatedAt: iso(now - 2 * DAY), note: 'Placeholder: updated voice sliders' },
    { version: 'v0.1', updatedAt: iso(now - 12 * DAY), note: 'Placeholder: first draft' },
  ];
}
