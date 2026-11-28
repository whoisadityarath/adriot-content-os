import 'server-only';
import type { Platform } from '@/types';
import { NotImplementedError, type PlatformClient } from './types';

function stub(platform: Platform, name: string, scopes: readonly string[]): PlatformClient {
  return {
    platform,
    scopes,
    authUrl: () => {
      throw new NotImplementedError(`${name} OAuth`);
    },
    exchangeCode: async () => {
      throw new NotImplementedError(`${name} token exchange`);
    },
    fetchAccount: async () => {
      throw new NotImplementedError(`${name} account fetch`);
    },
    fetchPostMetrics: async () => {
      throw new NotImplementedError(`${name} metrics`);
    },
    publish: async () => {
      throw new NotImplementedError(`${name} publishing`);
    },
  };
}

/** Instagram API with Instagram Login (Creator/Business account, no Facebook Page needed). */
export const instagram = stub('instagram', 'Instagram', [
  'instagram_business_basic',
  'instagram_business_manage_insights',
  'instagram_business_content_publish',
  'instagram_business_manage_comments',
]);

/** YouTube Data API v3 + YouTube Analytics API (Google Cloud OAuth). */
export const youtube = stub('youtube', 'YouTube', [
  'https://www.googleapis.com/auth/youtube.readonly',
  'https://www.googleapis.com/auth/yt-analytics.readonly',
  'https://www.googleapis.com/auth/youtube.upload',
]);

/** Share on LinkedIn for posting; Member Post Analytics needs Community Management API approval. */
export const linkedin = stub('linkedin', 'LinkedIn', ['w_member_social', 'r_member_postAnalytics']);

/** X API v2 (pay-per-use credits): read own posts + metrics, post tweets and threads. */
export const x = stub('x', 'X', ['tweet.read', 'tweet.write', 'users.read', 'offline.access']);

export const platformClients: Record<Platform, PlatformClient> = { instagram, youtube, linkedin, x };
