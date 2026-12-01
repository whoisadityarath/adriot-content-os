'use client';

import type { AgentId, DateRange, Platform } from '@/types';
import { repos } from '@/lib/data';
import { useRepoQuery } from './use-repo-query';

export const useIdeas = () => useRepoQuery(() => repos.ideas.list(), []);
export const useSignals = () => useRepoQuery(() => repos.ideas.signals(), []);

export const useContentList = () => useRepoQuery(() => repos.content.list(), []);
export const useContent = (id: string) => useRepoQuery(() => repos.content.get(id), [id]);

export const useExperiments = () => useRepoQuery(() => repos.experiments.list(), []);

export const useAssets = () => useRepoQuery(() => repos.assets.list(), []);

export const useSnapshots = (range: DateRange, platform?: Platform) =>
  useRepoQuery(() => repos.analytics.snapshots(range, platform), [range.preset, range.from, range.to, platform]);

export const usePosts = (range?: DateRange, platform?: Platform) =>
  useRepoQuery(() => repos.analytics.posts(range, platform), [range?.preset, range?.from, range?.to, platform]);

/** Bundles everything the analytics pages need for one range + platform. */
export const useAnalytics = (range: DateRange, platform?: Platform) =>
  useRepoQuery(async () => {
    const [snapshots, posts, insights, heatmap] = await Promise.all([
      repos.analytics.snapshots(range, platform),
      repos.analytics.posts(range, platform),
      repos.analytics.insights(platform),
      repos.analytics.heatmap(platform),
    ]);
    return { snapshots, posts, insights, heatmap };
  }, [range.preset, range.from, range.to, platform]);

export const useInsights = (platform?: Platform) => useRepoQuery(() => repos.analytics.insights(platform), [platform]);
export const useBestTimes = () => useRepoQuery(() => repos.analytics.bestTimes(), []);

export const useAgents = () => useRepoQuery(() => repos.agents.list(), []);
export const useAgent = (id: AgentId) => useRepoQuery(() => repos.agents.get(id), [id]);
export const useAgentRuns = (id?: AgentId) => useRepoQuery(() => repos.agents.runs(id), [id]);

export const useBrand = () => useRepoQuery(() => repos.brand.get(), []);
export const usePillars = () => useRepoQuery(async () => (await repos.brand.get()).identity.pillars, []);
export const useFormats = () => useRepoQuery(async () => (await repos.brand.get()).formats, []);
export const useBrandHistory = () => useRepoQuery(() => repos.brand.history(), []);

export const usePortfolio = () => useRepoQuery(() => repos.portfolio.list(), []);
export const useSettings = () => useRepoQuery(() => repos.settings.get(), []);

export const useFeed = (limit = 20) => useRepoQuery(() => repos.activity.feed(limit), [limit]);
export const useNotifications = () => useRepoQuery(() => repos.activity.notifications(), []);

export const useCurrentUser = () => useRepoQuery(() => repos.auth.currentUser(), []);
export const useWorkspaces = () => useRepoQuery(() => repos.workspaces.list(), []);
export const useActiveWorkspace = () => useRepoQuery(() => repos.workspaces.active(), []);
