// The ONLY data entry point the UI imports.
// DATA_SOURCE (set in .env, inlined by next.config.ts) picks the implementation.
import type { Repos } from './repository';
import { mockRepos } from './mock';

function selectRepos(): Repos {
  const source = process.env.DATA_SOURCE ?? 'mock';
  switch (source) {
    case 'mock':
      return mockRepos;
    // case 'supabase': return supabaseRepos;  // later phase
    default:
      throw new Error(`Unknown DATA_SOURCE "${source}". Use "mock".`);
  }
}

export const repos: Repos = selectRepos();
export type * from './repository';
export { onDataChange } from './events';
