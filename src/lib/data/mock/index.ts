import type { Repos } from '../repository';
import { mockAgentsRepo } from './agents';
import { mockContentRepo } from './content';
import { mockExperimentsRepo } from './experiments';
import { mockAuthRepo, mockWorkspacesRepo } from './workspaces';
import { mockIdeasRepo } from './ideas';
import {
  mockActivityRepo,
  mockAnalyticsRepo,
  mockAssetsRepo,
  mockBrandRepo,
  mockPortfolioRepo,
  mockSettingsRepo,
} from './other';

export const mockRepos: Repos = {
  auth: mockAuthRepo,
  workspaces: mockWorkspacesRepo,
  ideas: mockIdeasRepo,
  content: mockContentRepo,
  experiments: mockExperimentsRepo,
  assets: mockAssetsRepo,
  analytics: mockAnalyticsRepo,
  agents: mockAgentsRepo,
  brand: mockBrandRepo,
  portfolio: mockPortfolioRepo,
  settings: mockSettingsRepo,
  activity: mockActivityRepo,
};
