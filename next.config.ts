import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // DATA_SOURCE selects the data implementation (see src/lib/data/index.ts).
  env: { DATA_SOURCE: process.env.DATA_SOURCE ?? 'mock' },
};

export default nextConfig;
