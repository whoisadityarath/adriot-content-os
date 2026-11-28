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

export interface Pillar {
  id: string;
  name: string;
  /** Token name from tokens.css, e.g. "pillar-1". */
  color: string;
  description: string;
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
  whatToSteal: string;
  tags: string[];
}

export interface VideoFormat {
  id: string;
  name: string;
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
  };
  voice: {
    sliders: ToneSlider[];
    dos: string[];
    donts: string[];
    examples: string;
  };
  visual: {
    palette: { name: string; hex: string }[];
    fonts: string[];
    logoNotes: string;
    thumbnailRules: string;
    captionStyle: string;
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
