import type { Metadata } from 'next';
import { PortfolioManager } from '@/components/portfolio/portfolio-manager';

export const metadata: Metadata = { title: 'Portfolio' };

export default function Page() {
  return <PortfolioManager />;
}
