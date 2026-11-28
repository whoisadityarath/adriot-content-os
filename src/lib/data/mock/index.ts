import type { Repos } from '../repository';
import { mockAgentsRepo } from './agents';
import { mockContentRepo } from './content';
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
  ideas: mockIdeasRepo,
  content: mockContentRepo,
  assets: mockAssetsRepo,
  analytics: mockAnalyticsRepo,
  agents: mockAgentsRepo,
  brand: mockBrandRepo,
  portfolio: mockPortfolioRepo,
  settings: mockSettingsRepo,
  activity: mockActivityRepo,
};
