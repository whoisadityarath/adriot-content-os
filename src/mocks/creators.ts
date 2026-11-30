// Brand Guidelines §2: 80 creators to study, 20 per platform. Links open a platform search.
import type { Inspiration, Platform } from '@/types';

type Row = [creator: string, style: string, steal: string, tags?: string];

const YOUTUBE: Row[] = [
  ['Ali Abdaal', 'Warm, nerdy, framework-driven; soft colour grade, clean text callouts', 'Named frameworks plus personal stories; on-screen book-style chapters'],
  ['Ryan Trahan', 'Story-first challenge series, very vulnerable, simple hand-drawn graphics', 'Multi-part series with a clear goal and a ticking counter', 'experiment'],
  ['Casey Neistat', 'The original cinematic vlog: fast cuts, timelapses, text that leaves the viewer to piece things together', 'Montage pacing and opening on a strong visual', 'editing'],
  ['Johnny Harris', 'Documentary explainer; rich maps, paper textures, research on screen', 'Show research on screen: maps, documents, highlights'],
  ['Iman Gadzhi', 'Premium dark UI graphics, glow, rounded cards, one consistent palette', 'Dark UI-style data cards for numbers', 'graphics'],
  ["Matt D'Avella", 'Minimal, calm, symmetrical frames, lots of negative space', 'Restraint: one idea per frame', 'still'],
  ['Colin and Samir', 'Creator-economy journalism, two-person banter, interviews', 'Curiosity-led interviews with other builders'],
  ['Michelle Khare', '"Challenge Accepted": tries hard things end to end', 'The "I tried X for N days" structure with real stakes', 'experiment'],
  ['Yes Theory', 'Seeking discomfort, emotional travel stories', 'Big emotional peaks; strangers become characters', 'roam'],
  ['Noah Kagan', 'Business experiments with real money, playful energy', 'Starting a business on camera with a budget and deadline', 'experiment'],
  ['Codie Sanchez', 'Contrarian "boring business" deals, numbers first', 'Unsexy businesses made exciting (GROUND)', 'ground'],
  ['Mark Tilbury', 'Money/entrepreneurship explainers, very clear B-roll', 'Simple visual metaphors for money ideas'],
  ['Nischa', 'Finance plus life choices in her 20s/30s, calm and personal', 'Honest money transparency for young people'],
  ['Jeff Su', 'Hyper-clear productivity tutorials, tight screen recordings', 'Clean screen-capture zooms for tool demos', 'build'],
  ['Peter McKinnon', 'Cinematic B-roll, colour grading, gear and craft', 'B-roll as an art form (MAKE)', 'make'],
  ['Dan Koe', 'Long monologue essays, philosophy plus one-person business', 'Deep-think episodes for THINK', 'think'],
  ['Ishan Sharma', 'Indian 20s builder, college dropout to creator/founder', 'Indian student/20s framing, career choices'],
  ['Raj Shamani', 'Figuring Out podcast; the name is literally the theme', 'Long interviews feeding dozens of clips'],
  ['Ankur Warikoo', 'Indian founder sharing money, failure and life lessons', 'Brutally honest failure stories, Hinglish ease'],
  ['Varun Mayya', 'Indian AI/tech founder, fast, sharp, takes on news', 'Daily take on AI news with an Indian lens'],
];

const INSTAGRAM: Row[] = [
  ['Varun Mayya', 'Talking-head AI/tech news; team scripts from his daily voice-note takes', 'Voice note → script pipeline (fits the content OS)', 'build'],
  ['Raj Shamani', 'Podcast clips posted daily, huge repurposing machine', 'One long piece → many clips', 'repurposing'],
  ['Ankur Warikoo', 'Direct-to-camera lessons, numbered advice, minimal edit', 'Clean, high-trust talking head'],
  ['Ishan Sharma', 'Fast-cut career and productivity reels for young Indians', 'Relatable college/20s hooks', 'hooks'],
  ['Sharan Hegde', 'Finance made funny, characters and skits', 'Humour to explain dry business ideas'],
  ['Nikhil Kamath', 'Calm, premium, curious founder-investor', 'Questions instead of answers; understated look'],
  ['Tanmay Bhat', 'Comedy instincts applied to creator and business content', 'Self-roast and timing'],
  ['Shlok Srivastava (Tech Burner)', 'Creator who built product brands, high-energy', 'Showing a creator building a real business'],
  ['Iman Gadzhi', 'Bold captions, fast zooms, Montserrat type', 'Retention editing (but not his font)', 'editing'],
  ['Alex Hormozi', 'Dense captions, blunt one-liners, value-packed clips', 'Every line earns its place'],
  ['Steven Bartlett', 'Cinematic podcast clips, emotional quotes', 'Moody, high-production clip framing'],
  ['Gary Vaynerchuk', 'Raw documentary clips of real work moments', 'Fly-on-the-wall documentation'],
  ['Simon Squibb', 'Street interviews asking people about their dreams', 'Street-level conversations (Bhubaneswar markets)', 'roam'],
  ['Codie Sanchez', 'Punchy fragments, deal breakdowns', 'Number-led openers', 'hooks'],
  ['Dan Koe', 'Minimal visuals, quote-card aesthetic', 'Text-forward, calm reels for THINK', 'think'],
  ['Kallaway', 'Short-form strategist, tight visual hooks and storytelling formats', 'Visual hook in the first second', 'hooks'],
  ['Ali Abdaal', 'Softer, friendly talking head with B-roll', 'Friendly, approachable tone'],
  ['Nischa', 'Calm money reels, clean graphics', 'Calm authority without hype'],
  ['Ryan Trahan', 'Shorts that feel like mini movies', 'Narrative arc in 60 seconds'],
  ['Matt Gray', 'Founder systems, hook-led reels', 'Systems and repeatable formats'],
];

const LINKEDIN: Row[] = [
  ['Justin Welsh', 'Short paragraphs, personal opener, one idea per post', 'One idea per post', 'writing'],
  ['Sahil Bloom', 'Names a framework, then 3–5 numbered parts; about 131 words a post, no hashtags', 'Short, punchy, framework-led', 'writing'],
  ['Matt Gray', 'Processes broken into named steps', 'The content OS as a named system'],
  ['Codie Sanchez', 'Opens with a specific deal, then the numbers and reasoning', 'Distribution business deals with numbers', 'ground'],
  ['Amelia Sordell', 'Direct, opinionated, uses her agency as case study', 'Social Alchemy Lab as live case study', 'business'],
  ['Jasmin Alic', 'LinkedIn copywriting craft, formatting, hooks', 'Hook-and-whitespace craft', 'hooks'],
  ['Lara Acosta', 'Young founder voice, authentic personal branding', 'A 20-something on LinkedIn without stiffness'],
  ['Richard van der Blom', 'Data-led findings and algorithm research', 'Posts that share your own data'],
  ['Dickie Bush', 'Writing systems, "ship 30" consistency', 'Daily writing habit, atomic essays'],
  ['Nicolas Cole', 'Category design, structured long posts', 'Naming your own category'],
  ['Ruben Hassid', 'AI tools explained simply, carousels', 'AI how-to carousels', 'carousel'],
  ['Alex Banks', 'AI news and tools for professionals', 'AI news summaries for business people'],
  ['Chris Donnelly', 'Founder lessons, visual infographics', 'Clean infographic posts', 'carousel'],
  ['Steven Bartlett', 'Story-driven reflections from business life', 'Emotional business stories'],
  ['Dan Koe', 'Reads like "notes to myself"', 'Diary-like framing'],
  ['Ankur Warikoo', 'Long, candid posts about money and failure', 'Indian candour'],
  ['Kunal Shah', 'One-line observations on Indian consumer behaviour', 'Sharp observations from distribution data', 'ground'],
  ['Shubhangi Madan Vatsa', 'Indian personal-brand strategist; milestone posts perform best', 'Milestone posts'],
  ['Srishti Mishra', 'Indian B2B founder branding', 'Founder-to-founder voice in India'],
  ['Varun Mayya', 'Builder updates, AI and media business', 'Building in public as an Indian founder'],
];

const X: Row[] = [
  ['Pieter Levels (@levelsio)', 'Raw build-in-public, revenue screenshots, many small products', 'Public numbers on every app', 'build'],
  ['Marc Lou', 'Playful indie hacker, ships fast, memes plus MRR', 'Fun launch posts'],
  ['Tibo', 'Growth tips for builders, very consistent', 'Daily cadence'],
  ['Danny Postma', 'AI products built and sold in public', 'AI app build updates', 'build'],
  ['Arvid Kahl', 'Thoughtful bootstrapper essays', 'Reflection posts'],
  ['Sahil Lavingia', 'Candid founder lessons, contrarian', 'Honest post-mortems'],
  ['Greg Isenberg', 'Startup and community ideas, idea threads', '"Here is an app idea" posts'],
  ['Shaan Puri', 'Business-idea listicles, conversational', 'Real numbers, no long preambles'],
  ['Sam Parr', 'Blunt business stories', 'Short punchy stories'],
  ['Naval', 'Compressed aphorisms', 'One-line truths'],
  ['Paul Graham', 'Essay-like compression', 'Clear thinking in few words'],
  ['George Mack', 'Mental models, high-agency ideas', 'Named concepts'],
  ['Jack Butcher', 'Visual one-liners (Visualize Value)', 'Simple diagram plus line'],
  ['Dan Koe', 'Philosophy plus business; long-form X articles', 'Long X articles for big ideas'],
  ['Sahil Bloom', 'Hook, 7–12 tweet threads, CTA', 'Thread structure', 'writing'],
  ['David Perell', 'Writing-craft observations', 'Notes on your craft'],
  ['Kunal Shah', 'Sharp Indian consumer insight', 'Indian market one-liners', 'ground'],
  ['Varun Mayya', 'Fast AI takes with Indian context', 'Quick reactions to AI news'],
  ['Nikita Bier', 'Consumer-app growth, witty', 'Witty app-growth takes'],
  ['Alex Hormozi', 'Dense business one-liners', 'Short business maxims'],
];

const SEARCH: Record<Platform, (q: string) => string> = {
  youtube: (q) => `https://www.youtube.com/results?search_query=${q}`,
  instagram: (q) => `https://www.instagram.com/explore/search/keyword/?q=${q}`,
  linkedin: (q) => `https://www.linkedin.com/search/results/all/?keywords=${q}`,
  x: (q) => `https://x.com/search?q=${q}`,
};

function rows(platform: Platform, list: Row[]): Inspiration[] {
  return list.map(([creator, style, whatToSteal, tags], i) => ({
    id: `ins_${platform}_${i + 1}`,
    url: SEARCH[platform](encodeURIComponent(creator.replace(/\s*\(.*\)/, ''))),
    platform,
    creator,
    style,
    whatToSteal,
    tags: tags ? [tags] : [],
  }));
}

export const CREATORS: Inspiration[] = [
  ...rows('youtube', YOUTUBE),
  ...rows('instagram', INSTAGRAM),
  ...rows('linkedin', LINKEDIN),
  ...rows('x', X),
];
