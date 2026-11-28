import type { BrandBrain, BrandVersion, Pillar, VideoFormat } from '@/types';
import { DAY, iso } from './rng';

export const PILLARS: Pillar[] = [
  { id: 'p_ai', name: 'AI Creative Production', color: 'pillar-1', description: 'How AI changes the way ads, films and content get made.' },
  { id: 'p_studio', name: 'Building the Studio', color: 'pillar-2', description: 'Behind the scenes of growing Social Alchemy Lab.' },
  { id: 'p_founder', name: 'Founder Life', color: 'pillar-3', description: 'Honest lessons on clients, money, hiring and focus.' },
  { id: 'p_film', name: 'Filmmaking with AI', color: 'pillar-4', description: 'Shots, tools and workflows for AI-assisted films.' },
  { id: 'p_tools', name: 'Tools & Workflows', color: 'pillar-5', description: 'Practical stacks and templates people can copy.' },
];

export const FORMATS: VideoFormat[] = [
  {
    id: 'f_explainer',
    name: 'Talking-head explainer 60s',
    structure: ['Hook (0–2s)', 'Problem', '3 points', 'Payoff', 'CTA'],
    lengthSec: [45, 75],
    platforms: ['instagram', 'youtube', 'linkedin'],
    shotListTemplate: [
      { n: 1, description: 'Hook line to camera', framing: 'Close-up', durationSec: 3 },
      { n: 2, description: 'Problem setup', framing: 'Medium', broll: 'Screen recording', durationSec: 12 },
      { n: 3, description: 'Three points', framing: 'Medium', broll: 'Text overlays', durationSec: 35 },
      { n: 4, description: 'Payoff and CTA', framing: 'Close-up', durationSec: 8 },
    ],
    editingNotes: 'Cut every 2–3s. Big captions. No intro music.',
  },
  {
    id: 'f_build',
    name: 'Behind the build',
    structure: ['Cold open on result', 'Rewind', 'Process montage', 'Lesson'],
    lengthSec: [60, 180],
    platforms: ['instagram', 'youtube'],
    shotListTemplate: [
      { n: 1, description: 'Final result reveal', framing: 'Wide', durationSec: 4 },
      { n: 2, description: 'Desk / screen process', framing: 'Over shoulder', broll: 'Timelapse', durationSec: 40 },
      { n: 3, description: 'Lesson to camera', framing: 'Medium', durationSec: 15 },
    ],
    editingNotes: 'Speed ramps on process. Keep real sound from the studio.',
  },
  {
    id: 'f_breakdown',
    name: 'Breakdown',
    structure: ['Show the piece', 'Pause and annotate', 'How it was made', 'Takeaway'],
    lengthSec: [60, 600],
    platforms: ['youtube', 'x', 'linkedin'],
    shotListTemplate: [
      { n: 1, description: 'Play the reference piece', framing: 'Full screen', durationSec: 8 },
      { n: 2, description: 'Annotated freeze frames', framing: 'Screen', broll: 'Arrows, zooms', durationSec: 60 },
      { n: 3, description: 'Takeaway to camera', framing: 'Medium', durationSec: 12 },
    ],
    editingNotes: 'Use freeze frames with drawn annotations. Calm pacing.',
  },
  {
    id: 'f_thread',
    name: 'Text thread / carousel',
    structure: ['Hook slide', '5–8 value slides', 'Summary', 'CTA'],
    lengthSec: [0, 0],
    platforms: ['x', 'linkedin', 'instagram'],
    shotListTemplate: [],
    editingNotes: 'One idea per slide. Large type. Consistent template.',
  },
];

export function buildBrandBrain(now: number): BrandBrain {
  return {
    version: 'v0.3',
    updatedAt: iso(now - 2 * 3600_000),
    placeholder: true,
    identity: {
      mission:
        '<p><strong>PLACEHOLDER — to be replaced.</strong></p><p>Show founders and creatives how to make better work, faster, with AI — by building in public.</p>',
      positioning:
        '<p>For founders and creative teams who feel AI is moving faster than they are, Adriot is the practical operator who shows the real workflow, not the hype.</p>',
      audience:
        '<p>Founders of small studios and agencies, in-house creative leads, and solo creators aged 22–40 who already use AI tools but lack a system.</p>',
      pillars: PILLARS,
      avoid: ['Politics', 'Crypto price talk', 'Tool drama and call-outs', 'Get-rich-quick claims'],
    },
    voice: {
      sliders: [
        { id: 'formal', left: 'Formal', right: 'Casual', value: 70 },
        { id: 'serious', left: 'Serious', right: 'Playful', value: 45 },
        { id: 'calm', left: 'Calm', right: 'Intense', value: 35 },
      ],
      dos: ['Lead with the result', 'Use numbers', 'Show the screen', 'Say "here is how"'],
      donts: ['"Game-changer"', '"In today\'s fast-paced world"', 'Clickbait without payoff', 'Long intros'],
      examples:
        '<p>"I made this ad in 4 hours with AI. Here is the exact workflow, step by step."</p><p>"We lost a client last month. Here is what I changed in how we pitch."</p>',
    },
    visual: {
      palette: [
        { name: 'Ink', hex: '#111111' },
        { name: 'Paper', hex: '#F5F5F5' },
        { name: 'Accent', hex: '#6B5CE6' },
      ],
      fonts: ['Geist (headings)', 'Geist (body)'],
      logoNotes: 'Text wordmark ADRIOT until the final logo is ready.',
      thumbnailRules:
        '<ul><li>Face plus one object or result</li><li>Max 4 words</li><li>High contrast, no clutter</li></ul>',
      captionStyle: '<p>Short lines. One emoji max. End with a question or a clear next step.</p>',
    },
    inspirations: [
      { id: 'ins_1', url: 'https://example.com/ref-1', platform: 'youtube', creator: 'Reference creator A', imageUrl: '/placeholder/thumb-1.svg', whatToSteal: 'Annotated freeze frames in breakdowns.', tags: ['breakdown', 'editing'] },
      { id: 'ins_2', url: 'https://example.com/ref-2', platform: 'instagram', creator: 'Reference creator B', imageUrl: '/placeholder/thumb-2.svg', whatToSteal: 'Hook in the first second with the final result.', tags: ['hooks'] },
      { id: 'ins_3', url: 'https://example.com/ref-3', platform: 'linkedin', creator: 'Reference creator C', imageUrl: '/placeholder/thumb-3.svg', whatToSteal: 'Story-led posts with a single lesson.', tags: ['writing'] },
      { id: 'ins_4', url: 'https://example.com/ref-4', platform: 'x', creator: 'Reference creator D', imageUrl: '/placeholder/thumb-4.svg', whatToSteal: 'Threads with one screenshot per post.', tags: ['threads'] },
      { id: 'ins_5', url: 'https://example.com/ref-5', platform: 'youtube', creator: 'Reference creator E', imageUrl: '/placeholder/thumb-5.svg', whatToSteal: 'Calm colour grade and clean studio sound.', tags: ['grade', 'audio'] },
    ],
    formats: FORMATS,
    editingGuide: {
      sections: [
        { id: 'pacing', title: 'Pacing', body: '<p>Cut every 2–3 seconds on short form. Let breakdowns breathe.</p>' },
        { id: 'cuts', title: 'Cuts and transitions', body: '<p>Hard cuts by default. No spinning transitions.</p>' },
        { id: 'broll', title: 'B-roll rules', body: '<p>Show the screen or the result whenever a tool is named.</p>' },
        { id: 'music', title: 'Music and sound design', body: '<p>Low, steady beds. Subtle whooshes on text only.</p>' },
        { id: 'subtitles', title: 'Subtitle style', body: '<p>Two lines max, centred lower third, key words highlighted.</p>' },
        { id: 'grade', title: 'Colour grade', body: '<p>Neutral, slightly warm skin, soft contrast.</p>' },
      ],
      referenceClips: [
        { id: 'clip_1', title: 'Pacing reference', url: 'https://example.com/clip-1' },
        { id: 'clip_2', title: 'Subtitle reference', url: 'https://example.com/clip-2' },
      ],
    },
  };
}

export function buildBrandHistory(now: number): BrandVersion[] {
  return [
    { version: 'v0.3', updatedAt: iso(now - 2 * 3600_000), note: 'Updated voice sliders' },
    { version: 'v0.2', updatedAt: iso(now - 3 * DAY), note: 'Added video formats' },
    { version: 'v0.1', updatedAt: iso(now - 12 * DAY), note: 'First draft' },
  ];
}
