import type { Metadata } from 'next';
import { PublicPortfolio } from '@/components/portfolio/public-portfolio';

export const metadata: Metadata = {
  title: { absolute: 'Aditya · Portfolio' },
  description: 'Selected work by Aditya, founder of Social Alchemy Lab.',
};

export default function Page() {
  return <PublicPortfolio />;
}
