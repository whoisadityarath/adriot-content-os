import { nanoid } from 'nanoid';
import type { Platform } from '@/types';
import type {
  ActivityRepo,
  AnalyticsRepo,
  AssetsRepo,
  BrandRepo,
  PortfolioRepo,
  PostRow,
  SettingsRepo,
} from '../repository';
import { OWNER_ADITYA, PLATFORM_IDS } from '@/lib/constants';
import { inRange, rangeBounds } from '@/lib/analytics';
import { buildHeatmap } from '@/mocks/analytics';
import { clone, delay, mutateDb, readDb, readDelay, resetDb } from './store';

export const mockAssetsRepo: AssetsRepo = {
  async list() {
    const db = await readDelay();
    return clone(db.assets).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },
  async create(input) {
    await delay();
    return mutateDb((db) => {
      const asset = {
        id: `ast_${nanoid(8)}`,
        ...input,
        thumbUrl: input.type === 'image' ? input.url : input.type === 'audio' ? '/placeholder/audio.svg' : '/placeholder/doc.svg',
        sourceTool: 'upload' as const,
        tags: ['upload'],
        contentIds: [],
        createdBy: OWNER_ADITYA,
        createdAt: new Date().toISOString(),
      };
      if (input.type === 'video') asset.thumbUrl = '/placeholder/thumb-1.svg';
      db.assets.unshift(asset);
      return clone(asset);
    });
  },
  async link(assetId, contentId) {
    await delay();
    mutateDb((db) => {
      const asset = db.assets.find((a) => a.id === assetId);
      const piece = db.content.find((c) => c.id === contentId);
      if (!asset || !piece) throw new Error('Asset or content not found');
      if (!asset.contentIds.includes(contentId)) asset.contentIds.push(contentId);
      if (!piece.assetIds.includes(assetId)) piece.assetIds.push(assetId);
    });
  },
  async unlink(assetId, contentId) {
    await delay();
    mutateDb((db) => {
      const asset = db.assets.find((a) => a.id === assetId);
      const piece = db.content.find((c) => c.id === contentId);
      if (asset) asset.contentIds = asset.contentIds.filter((id) => id !== contentId);
      if (piece) piece.assetIds = piece.assetIds.filter((id) => id !== assetId);
    });
  },
};

export const mockAnalyticsRepo: AnalyticsRepo = {
  async snapshots(range, platform) {
    const db = await readDelay();
    const [from, to] = rangeBounds(range);
    return clone(
      db.snapshots.filter((s) => {
        const t = new Date(s.date).getTime();
        return t >= from && t <= to && (!platform || s.platform === platform);
      }),
    );
  },
  async posts(range, platform) {
    const db = await readDelay();
    const rows: PostRow[] = [];
    for (const c of db.content) {
      for (const v of c.versions) {
        if (!v.publishedAt || (platform && v.platform !== platform)) continue;
        if (range && !inRange(v.publishedAt, range)) continue;
        rows.push({ contentId: c.id, title: c.title, pillarId: c.pillarId, formatId: c.formatId, thumbUrl: c.thumbUrl, version: clone(v) });
      }
    }
    return rows.sort((a, b) => (b.version.metrics?.views ?? 0) - (a.version.metrics?.views ?? 0));
  },
  async insights(platform) {
    const db = await readDelay();
    return clone(platform ? db.insights.filter((i) => !i.platform || i.platform === platform) : db.insights);
  },
  async heatmap(platform) {
    await readDelay();
    return buildHeatmap(platform ?? 'all');
  },
  async bestTimes() {
    await readDelay();
    const out = {} as Record<Platform, number[]>;
    for (const p of PLATFORM_IDS) {
      out[p] = buildHeatmap(p).map((row) => row.indexOf(Math.max(...row)));
    }
    return out;
  },
};

function bumpVersion(v: string): string {
  const [major, minor] = v.replace('v', '').split('.').map(Number);
  return `v${major}.${(minor ?? 0) + 1}`;
}

export const mockBrandRepo: BrandRepo = {
  async get() {
    const db = await readDelay();
    return clone(db.brand);
  },
  async history() {
    const db = await readDelay();
    return clone(db.brandHistory);
  },
  async update(patch, note) {
    await delay();
    return mutateDb((db) => {
      const version = bumpVersion(db.brand.version);
      const updatedAt = new Date().toISOString();
      db.brand = { ...db.brand, ...patch, version, updatedAt };
      db.brandHistory.unshift({ version, updatedAt, note });
      return clone(db.brand);
    });
  },
};

export const mockPortfolioRepo: PortfolioRepo = {
  async list() {
    const db = await readDelay();
    return clone(db.portfolio).sort((a, b) => a.order - b.order);
  },
  async save(items) {
    await delay();
    mutateDb((db) => {
      db.portfolio = items.map((it, i) => ({ ...it, order: i }));
    });
  },
};

export const mockSettingsRepo: SettingsRepo = {
  async get() {
    // Settings never simulate errors, so the switch can always be turned off.
    await delay();
    return clone(readDb().settings);
  },
  async update(patch) {
    await delay();
    return mutateDb((db) => {
      db.settings = { ...db.settings, ...patch };
      return clone(db.settings);
    });
  },
  async reset() {
    await delay();
    resetDb();
  },
};

export const mockActivityRepo: ActivityRepo = {
  async feed(limit = 20) {
    const db = await readDelay();
    return clone(db.feed.slice(0, limit));
  },
  async notifications() {
    await delay();
    return clone(readDb().notifications);
  },
  async markAllRead() {
    await delay();
    mutateDb((db) => db.notifications.forEach((n) => (n.read = true)));
  },
};
