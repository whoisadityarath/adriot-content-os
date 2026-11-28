import 'server-only';
import type { Platform, PostMetrics } from '@/types';

/** Raised by every stub until the real integration is built. */
export class NotImplementedError extends Error {
  constructor(what: string) {
    super(`${what} is not implemented yet (front-end phase).`);
  }
}

export interface OAuthTokens {
  accessToken: string;
  refreshToken?: string;
  expiresAt: string;
  scopes: string[];
}

/** Shared shape for social platform APIs. Tokens stay on the server. */
export interface PlatformClient {
  platform: Platform;
  scopes: readonly string[];
  /** URL to start OAuth. The callback is handled by a server route. */
  authUrl(state: string, redirectUri: string): string;
  exchangeCode(code: string, redirectUri: string): Promise<OAuthTokens>;
  fetchAccount(tokens: OAuthTokens): Promise<{ followers: number; handle: string }>;
  fetchPostMetrics(tokens: OAuthTokens, externalIds: string[]): Promise<Record<string, PostMetrics>>;
  /** Only ever called after Aditya schedules. Agents never call this. */
  publish(tokens: OAuthTokens, input: { caption: string; mediaUrls: string[]; scheduledAt?: string }): Promise<{ externalId: string }>;
}

export interface NotionSync {
  pushContent(contentId: string): Promise<void>;
  pullContent(): Promise<void>;
}

export interface AssetGenerator {
  generateImage(prompt: string, opts?: { aspectRatio?: string }): Promise<{ url: string }>;
  generateThumbnail?(contentId: string): Promise<{ url: string }>;
}

export interface FootageStorage {
  listFiles(folderId: string): Promise<{ id: string; name: string; sizeBytes: number; url: string }[]>;
  upload(name: string, data: ArrayBuffer): Promise<{ id: string; url: string }>;
}

export interface AgentRunner {
  run(agentId: string, input: { prompt: string; model: string; temperature: number }): AsyncIterable<{ type: 'log' | 'output'; text: string }>;
}
