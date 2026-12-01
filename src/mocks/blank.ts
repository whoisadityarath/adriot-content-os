// A new, empty workspace: every feature is there, no content yet.
// The Brand Brain starts as a short outline for the team to fill in.
import type { BrandBrain, BrandVersion, Platform, Settings } from '@/types';
import { OWNER_ADITYA } from '@/lib/constants';
import { buildAgents } from './agents';
import type { MockDb, WorkspaceMeta } from './index';
import { iso } from './rng';

const todo = (what: string) => `<p>Not written yet. ${what}</p>`;
const PLATFORMS: Platform[] = ['youtube', 'instagram', 'linkedin', 'x'];

export function buildBlankBrand(name: string, now: number): BrandBrain {
  const section = (id: string, title: string, body: string) => ({ id, title, body });
  return {
    version: 'v0.1',
    updatedAt: iso(now),
    placeholder: true,
    identity: {
      mission: todo(`Who is ${name}, and why does this content exist?`),
      positioning: todo(`One line: what ${name} does that nobody else does.`),
      audience: todo('Who it is for, and what they want.'),
      pillars: [],
      avoid: [],
      contentSystem: todo('How content is organised: series, numbering, recurring formats.'),
    },
    voice: {
      sliders: [
        { id: 'formal', left: 'Formal', right: 'Casual', value: 50 },
        { id: 'serious', left: 'Serious', right: 'Playful', value: 50 },
        { id: 'calm', left: 'Calm', right: 'Energetic', value: 50 },
      ],
      dos: [],
      donts: [],
      examples: todo('Paste 2–3 posts that sound exactly right.'),
    },
    visual: {
      palette: [],
      fonts: [],
      logoNotes: '',
      colorRules: todo('Which colours, and where each one is used.'),
      typeRules: todo('Which fonts, and what each one is for.'),
      thumbnailRules: todo('What every thumbnail and cover must have.'),
      captionStyle: todo('Caption length, line breaks, hashtags, calls to action.'),
    },
    inspirations: [],
    formats: [],
    editingGuide: {
      sections: [
        section('feel', 'The feel', todo('Describe the edit in one sentence.')),
        section('pacing', 'Pacing', todo('Shot length and when to slow down.')),
        section('graphics', 'Graphics', todo('Cards, text, marks.')),
        section('subtitles', 'Captions', todo('Font, size, position, highlight colour.')),
        section('grade', 'Colour grade', todo('Look and feel of the footage.')),
      ],
      referenceClips: [],
    },
    playbook: {
      process: [
        section('capture', '1. Capture', todo('Where raw ideas and footage come from.')),
        section('package', '2. Package first', todo('Title, thumbnail and hook before the script.')),
        section('make', '3. Make', todo('Script, shoot, edit.')),
        section('check', '4. Check', todo('Run the brand test before anything goes out.')),
      ],
      platforms: PLATFORMS.map((platform) => ({ platform, job: 'Not decided yet', rules: todo('What this platform is for, and its rules.') })),
      repurposing: [],
      adriotTest: [
        'Does it fit a content pillar?',
        'Is there one real number, result or proof?',
        'Does it look and sound like the brand?',
        'Would the audience send it to a friend?',
      ],
    },
  };
}

export function buildBlankDb(meta: WorkspaceMeta, now: number = Date.now()): MockDb {
  const brand = buildBlankBrand(meta.name, now);
  const history: BrandVersion[] = [{ version: brand.version, updatedAt: brand.updatedAt, note: 'Workspace created' }];
  const settings: Settings = {
    accounts: PLATFORMS.map((platform) => ({ platform, state: 'not_connected' as const })),
    integrations: [
      { id: 'notion', name: 'Notion', connected: false },
      { id: 'canva', name: 'Canva', connected: false },
      { id: 'magnific', name: 'Magnific', connected: false },
      { id: 'gdrive', name: 'Google Drive', connected: false },
      { id: 'zapier', name: 'Zapier', connected: false },
    ],
    team: [{ id: 'aditya', name: 'Aditya', role: 'owner' }],
    notifications: { approval_needed: true, agent_failed: true, post_live: true, milestone: true },
    weeklyTargets: { instagram: 3, youtube: 1, linkedin: 2, x: 3 },
    simulateErrors: false,
  };
  return {
    workspace: meta,
    seededAt: iso(now),
    experiments: [],
    signals: [],
    ideas: [],
    content: [],
    assets: [],
    snapshots: [],
    // Agents exist from day one, all idle until there is something to work on.
    agents: buildAgents(now).map((a) => ({
      ...a,
      status: 'idle' as const,
      enabled: true,
      lastRunAt: undefined,
      promptTemplate: a.promptTemplate.replace('the Adriot brand', meta.name),
    })),
    runs: [],
    insights: [],
    brand,
    brandHistory: history,
    portfolio: [],
    settings,
    notifications: [],
    feed: [{ id: 'f_created', actor: OWNER_ADITYA, text: `Workspace created: ${meta.name}`, createdAt: iso(now) }],
  };
}
