// Repository interfaces: the contract between the UI and any data source.
// Every method is async so a real backend (Supabase, API routes) can drop in later.
import type {
  AccountSnapshot,
  ActivityEvent,
  Agent,
  AgentId,
  AgentRun,
  AppNotification,
  Asset,
  AssetFolder,
  AssetType,
  BrandBrain,
  BrandVersion,
  ContentPiece,
  DateRange,
  Experiment,
  ExperimentStatus,
  Idea,
  Insight,
  LogLine,
  Platform,
  PlatformVersion,
  PortfolioItem,
  QAReport,
  Settings,
  Signal,
  Stage,
  UserAccount,
  Workspace,
} from '@/types';

export interface NewIdeaInput {
  title: string;
  notes?: string;
  pillarId?: string;
  experimentId?: string;
  platforms?: Platform[];
}

export interface ExpandedBrief {
  ideaId: string;
  angle: string;
  outline: string[];
  hooks: string[];
  suggestedFormat: string;
  platforms: Platform[];
}

export interface IdeasRepo {
  list(): Promise<Idea[]>;
  signals(): Promise<Signal[]>;
  create(input: NewIdeaInput): Promise<Idea>;
  update(id: string, patch: Partial<Omit<Idea, 'id'>>): Promise<Idea>;
  archive(id: string): Promise<void>;
  promote(id: string): Promise<ContentPiece>;
  expand(id: string): Promise<ExpandedBrief>;
}

export type ScriptSection = 'hook' | 'body' | 'cta';

export interface ContentRepo {
  list(): Promise<ContentPiece[]>;
  get(id: string): Promise<ContentPiece | undefined>;
  update(id: string, patch: Partial<Omit<ContentPiece, 'id'>>): Promise<ContentPiece>;
  /** Throws if the move breaks a rule (e.g. scheduling before approval). */
  moveStage(id: string, stage: Stage): Promise<ContentPiece>;
  addComment(id: string, body: string): Promise<void>;
  saveScript(id: string, body: string): Promise<void>;
  regenerateSection(id: string, section: ScriptSection): Promise<void>;
  updateVersion(id: string, versionId: string, patch: Partial<Omit<PlatformVersion, 'id'>>): Promise<void>;
  runQA(id: string): Promise<QAReport>;
  approve(id: string): Promise<void>;
  requestChanges(id: string, note: string): Promise<void>;
  /** Manual action by Aditya only. Schedules every platform version at `at`. */
  schedule(id: string, at: string): Promise<void>;
  rescheduleVersion(id: string, versionId: string, at: string): Promise<void>;
  unscheduleVersion(id: string, versionId: string): Promise<void>;
  duplicate(id: string): Promise<ContentPiece>;
  archive(id: string): Promise<void>;
}

export interface NewAssetInput {
  name: string;
  folder: AssetFolder;
  type: AssetType;
  url: string;
  sizeBytes: number;
}

export interface AssetsRepo {
  list(): Promise<Asset[]>;
  create(input: NewAssetInput): Promise<Asset>;
  link(assetId: string, contentId: string): Promise<void>;
  unlink(assetId: string, contentId: string): Promise<void>;
}

/** A published (or scheduled) platform version with its parent piece. */
export interface PostRow {
  contentId: string;
  title: string;
  pillarId: string;
  formatId?: string;
  thumbUrl?: string;
  version: PlatformVersion;
}

export interface AnalyticsRepo {
  snapshots(range: DateRange, platform?: Platform): Promise<AccountSnapshot[]>;
  posts(range?: DateRange, platform?: Platform): Promise<PostRow[]>;
  insights(platform?: Platform): Promise<Insight[]>;
  /** 7 weekdays (Mon first) × 24 hours, relative engagement 0–100+. */
  heatmap(platform?: Platform): Promise<number[][]>;
  /** Best hour per weekday (Mon first) for each platform. */
  bestTimes(): Promise<Record<Platform, number[]>>;
}

export interface AgentsRepo {
  list(): Promise<Agent[]>;
  get(id: AgentId): Promise<Agent | undefined>;
  runs(agentId?: AgentId): Promise<AgentRun[]>;
  update(id: AgentId, patch: Partial<Omit<Agent, 'id'>>): Promise<Agent>;
  /** Simulates a run. Log lines stream through `onLog`. */
  runNow(id: AgentId, onLog?: (line: LogLine) => void): Promise<AgentRun>;
}

export interface NewExperimentInput {
  title: string;
  pillarId: string;
  bet: string;
  clockDays?: number;
}

/** The Log. Numbers are assigned in order and never reused. */
export interface ExperimentsRepo {
  list(): Promise<Experiment[]>;
  create(input: NewExperimentInput): Promise<Experiment>;
  update(id: string, patch: Partial<Omit<Experiment, 'id' | 'number'>>): Promise<Experiment>;
  /** Ending statuses (shipped, failed, killed) set endedAt. */
  setStatus(id: string, status: ExperimentStatus, lesson?: string): Promise<Experiment>;
}

export interface BrandRepo {
  get(): Promise<BrandBrain>;
  history(): Promise<BrandVersion[]>;
  /** Saves and bumps the version (v0.3 -> v0.4). */
  update(patch: Partial<Omit<BrandBrain, 'version' | 'updatedAt'>>, note: string): Promise<BrandBrain>;
}

export interface PortfolioRepo {
  list(): Promise<PortfolioItem[]>;
  save(items: PortfolioItem[]): Promise<void>;
}

export interface SettingsRepo {
  get(): Promise<Settings>;
  update(patch: Partial<Settings>): Promise<Settings>;
  /** Restores all demo data. */
  reset(): Promise<void>;
}

export interface ActivityRepo {
  feed(limit?: number): Promise<ActivityEvent[]>;
  notifications(): Promise<AppNotification[]>;
  markAllRead(): Promise<void>;
}

export interface SignUpInput {
  name: string;
  email: string;
  password: string;
}

/** Mock phase: accounts live in this browser only. Real auth arrives with the backend. */
export interface AuthRepo {
  currentUser(): Promise<UserAccount | null>;
  /** Throws "Email or password is wrong." on a bad match. */
  signIn(email: string, password: string): Promise<UserAccount>;
  /** Throws if the email is already used. Signs the new account in. */
  signUp(input: SignUpInput): Promise<UserAccount>;
  signOut(): Promise<void>;
}

export interface NewWorkspaceInput {
  name: string;
  description?: string;
}

/** Each workspace is a separate content OS with its own data. */
export interface WorkspacesRepo {
  list(): Promise<Workspace[]>;
  /** The workspace the app is showing, or null if none is open. */
  active(): Promise<Workspace | null>;
  /** Creates an empty workspace and opens it. */
  create(input: NewWorkspaceInput): Promise<Workspace>;
  open(id: string): Promise<void>;
  rename(id: string, name: string): Promise<Workspace>;
}

export interface Repos {
  auth: AuthRepo;
  workspaces: WorkspacesRepo;
  ideas: IdeasRepo;
  content: ContentRepo;
  experiments: ExperimentsRepo;
  assets: AssetsRepo;
  analytics: AnalyticsRepo;
  agents: AgentsRepo;
  brand: BrandRepo;
  portfolio: PortfolioRepo;
  settings: SettingsRepo;
  activity: ActivityRepo;
}
