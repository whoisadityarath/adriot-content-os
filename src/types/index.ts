// Domain model for Adriot Content OS. IDs are strings (nanoid), dates are ISO strings.

export type Platform = 'instagram' | 'youtube' | 'linkedin' | 'x';

export type Stage =
  | 'idea'
  | 'scripting'
  | 'ready_to_film'
  | 'editing'
  | 'repurposing'
  | 'brand_qa'
  | 'awaiting_approval'
  | 'scheduled'
  | 'live'
  | 'archived';

export type AgentId =
  | 'trend_scout'
  | 'strategist'
  | 'script_writer'
  | 'editor'
  | 'repurposer'
  | 'brand_qa'
  | 'analytics'
  | 'portfolio_curator';

export type Owner = { kind: 'agent'; agentId: AgentId } | { kind: 'human'; userId: string };

/** Pillars are told apart by their tag word (e.g. BUILD), never by colour. */
export interface Pillar {
  id: string;
  /** The tag word, uppercase: BUILD, BUSINESS, GROUND, MAKE, ROAM, THINK. */
  name: string;
  description: string;
}

/** The Log: every piece of content belongs to a numbered experiment. */
export type ExperimentStatus = 'running' | 'shipped' | 'failed' | 'paused' | 'killed';

/** Real numbers only. Shown in JetBrains Mono, so mono always means receipts. */
export interface Scoreboard {
  /** Rupees spent. */
  spent: number;
  /** Rupees earned. */
  earned: number;
  /** Users, retailers, clients or another count the experiment tracks. */
  count?: number;
  countLabel?: string;
}

export interface Experiment {
  id: string;
  /** Shown as EXP 027. */
  number: number;
  title: string;
  pillarId: string;
  status: ExperimentStatus;
  /** Goal, rules, stakes and clock in one or two lines. */
  bet: string;
  /** Length of the clock in days, if the experiment has one. */
  clockDays?: number;
  startedAt: string;
  endedAt?: string;
  scoreboard: Scoreboard;
  /** One honest line about what it taught. Filled when it ends. */
  lesson?: string;
}

export interface Signal {
  id: string;
  platform: Platform;
  sourceUrl: string;
  summary: string;
  metric: { label: string; value: number };
  detectedAt: string;
}

export type IdeaSource = 'trend_scout' | 'strategist' | 'aditya' | 'repurposed';
export type Effort = 'S' | 'M' | 'L';

export interface Idea {
  id: string;
  title: string;
  hook?: string;
  notes?: string;
  pillarId: string;
  experimentId?: string;
  source: IdeaSource;
  platforms: Platform[];
  formatId?: string;
  score: { total: number; trend: number; brand: number; history: number };
  effort: Effort;
  status: 'new' | 'promoted' | 'archived';
  signalIds: string[];
  createdAt: string;
}

export interface Brief {
  goal: string;
  audience: string;
  hookOptions: string[];
  chosenHook?: number;
  keyPoints: string[];
}

export interface ScriptVersion {
  id: string;
  /** HTML produced by the rich text editor. */
  body: string;
  author: Owner;
  createdAt: string;
}

export interface Shot {
  n: number;
  description: string;
  framing: string;
  broll?: string;
  durationSec: number;
}

export type VersionKind =
  | 'reel'
  | 'story'
  | 'carousel'
  | 'short'
  | 'long_video'
  | 'post'
  | 'article'
  | 'thread'
  | 'tweet';

export type AspectRatio = '9:16' | '1:1' | '4:5' | '16:9';

export interface PostMetrics {
  views?: number;
  impressions?: number;
  reach?: number;
  likes?: number;
  comments?: number;
  shares?: number;
  saves?: number;
  reposts?: number;
  bookmarks?: number;
  watchTimeMin?: number;
  avgViewDurationSec?: number;
  ctr?: number;
  followsGained?: number;
  profileVisits?: number;
  retention?: { t: number; pct: number }[];
  updatedAt: string;
}

export interface PlatformVersion {
  id: string;
  platform: Platform;
  kind: VersionKind;
  caption: string;
  hashtags: string[];
  aspectRatio: AspectRatio;
  assetIds: string[];
  scheduledAt?: string;
  publishedAt?: string;
  externalId?: string;
  metrics?: PostMetrics;
}

export interface QACheck {
  rule: string;
  result: 'pass' | 'warn' | 'fail';
  note?: string;
  fix?: string;
}

export interface QAReport {
  score: number;
  checks: QACheck[];
  createdAt: string;
}

export interface Comment {
  id: string;
  author: Owner;
  body: string;
  createdAt: string;
}

export interface ActivityEvent {
  id: string;
  actor: Owner;
  text: string;
  contentId?: string;
  ideaId?: string;
  createdAt: string;
}

export type Health = 'on_track' | 'blocked' | 'failed';

export interface ContentPiece {
  id: string;
  ideaId?: string;
  title: string;
  pillarId: string;
  experimentId?: string;
  formatId?: string;
  stage: Stage;
  owner: Owner;
  dueDate?: string;
  health: Health;
  /** Set when Aditya approves. Only approved pieces can be scheduled. */
  approvedAt?: string;
  thumbUrl?: string;
  brief: Brief;
  scriptVersions: ScriptVersion[];
  shotList: Shot[];
  assetIds: string[];
  versions: PlatformVersion[];
  qa?: QAReport;
  comments: Comment[];
  activity: ActivityEvent[];
  createdAt: string;
  updatedAt: string;
}

export type AssetFolder = 'raw' | 'edits' | 'thumbnails' | 'broll' | 'audio' | 'brand';
export type AssetType = 'video' | 'image' | 'audio' | 'doc';

export interface Asset {
  id: string;
  folder: AssetFolder;
  type: AssetType;
  name: string;
  url: string;
  thumbUrl?: string;
  durationSec?: number;
  width?: number;
  height?: number;
  sizeBytes: number;
  sourceTool?: 'magnific' | 'canva' | 'camera' | 'upload' | 'other';
  tags: string[];
  contentIds: string[];
  createdBy: Owner;
  createdAt: string;
}

export interface AccountSnapshot {
  platform: Platform;
  date: string;
  followers: number;
  views: number;
  engagements: number;
}

export type AgentStatus = 'idle' | 'running' | 'failed' | 'paused';

export interface Agent {
  id: AgentId;
  name: string;
  role: string;
  status: AgentStatus;
  enabled: boolean;
  schedule: string;
  model: string;
  temperature: number;
  promptTemplate: string;
  lastRunAt?: string;
  nextRunAt?: string;
}

export interface LogLine {
  t: string;
  level: 'info' | 'warn' | 'error';
  msg: string;
}

export interface AgentRun {
  id: string;
  agentId: AgentId;
  startedAt: string;
  finishedAt?: string;
  status: 'running' | 'success' | 'failed';
  summary: string;
  logs: LogLine[];
  touchedIds: string[];
}

export interface Insight {
  id: string;
  platform?: Platform;
  text: string;
  evidence: string;
  createdAt: string;
}

export interface Inspiration {
  id: string;
  url: string;
  platform: Platform | 'other';
  creator: string;
  imageUrl?: string;
  /** Their style in a line. */
  style?: string;
  whatToSteal: string;
  tags: string[];
}

/** Brand Guidelines §5: Fast (1.5–3s shots), Ground (3–6s), Still (6–12s). */
export type EditMode = 'fast' | 'ground' | 'still';

export interface VideoFormat {
  id: string;
  name: string;
  /** The Adriot recipe in one line. */
  recipe?: string;
  /** Creators who do this best (study list). */
  studied?: string;
  example?: string;
  editMode?: EditMode;
  structure: string[];
  lengthSec: [number, number];
  platforms: Platform[];
  shotListTemplate: Shot[];
  editingNotes: string;
}

export interface ToneSlider {
  id: string;
  left: string;
  right: string;
  /** 0 = fully left, 100 = fully right. */
  value: number;
}

export interface BrandBrain {
  version: string;
  updatedAt: string;
  placeholder: boolean;
  identity: {
    mission: string;
    positioning: string;
    audience: string;
    pillars: Pillar[];
    avoid: string[];
    /** The Log: numbered experiments with a status. */
    contentSystem: string;
  };
  voice: {
    sliders: ToneSlider[];
    dos: string[];
    donts: string[];
    examples: string;
  };
  visual: {
    /** role = what the colour is for, e.g. "Backgrounds, ~60%". */
    palette: { name: string; hex: string; role?: string }[];
    fonts: string[];
    logoNotes: string;
    colorRules: string;
    typeRules: string;
    thumbnailRules: string;
    captionStyle: string;
  };
  playbook: {
    /** How content gets made, in order. */
    process: { id: string; title: string; body: string }[];
    platforms: { platform: Platform; job: string; rules: string }[];
    repurposing: { output: string; count: string; how: string }[];
    /** The Adriot test. Every question must be a yes before anything goes out. */
    adriotTest: string[];
  };
  inspirations: Inspiration[];
  formats: VideoFormat[];
  editingGuide: {
    sections: { id: string; title: string; body: string }[];
    referenceClips: { id: string; title: string; url: string }[];
  };
}

export interface BrandVersion {
  version: string;
  updatedAt: string;
  note: string;
}

export type PortfolioSection = 'featured' | 'videos' | 'writing' | 'results';

export interface PortfolioItem {
  contentId: string;
  section: PortfolioSection;
  order: number;
  blurb: string;
  visible: boolean;
}

export type TeamRole = 'owner' | 'editor' | 'viewer';

export interface TeamMember {
  id: string;
  name: string;
  role: TeamRole;
}

export type ConnectionState = 'connected' | 'expired' | 'not_connected';

export type NotificationKind = 'approval_needed' | 'agent_failed' | 'post_live' | 'milestone';

export interface AppNotification {
  id: string;
  kind: NotificationKind;
  text: string;
  href: string;
  createdAt: string;
  read: boolean;
}

export interface Settings {
  accounts: { platform: Platform; state: ConnectionState; lastSyncAt?: string }[];
  integrations: { id: string; name: string; connected: boolean }[];
  team: TeamMember[];
  notifications: Record<NotificationKind, boolean>;
  weeklyTargets: Record<Platform, number>;
  simulateErrors: boolean;
}

export type RangePreset = '7d' | '28d' | '90d' | 'custom';

export interface DateRange {
  preset: RangePreset;
  /** yyyy-mm-dd, used when preset is "custom". */
  from?: string;
  to?: string;
}

/** A signed-in person. Mock phase: accounts live in this browser only. */
export interface UserAccount {
  id: string;
  name: string;
  email: string;
}

/**
 * One content operating system (Adriot, or a client). Every workspace has its own
 * Brand Brain, ideas, pipeline, Log, agents, analytics and settings.
 */
export interface Workspace {
  id: string;
  name: string;
  /** "demo" = seeded example data (Adriot). "blank" = starts empty. */
  kind: 'demo' | 'blank';
  description?: string;
  createdBy: string;
  createdAt: string;
}
