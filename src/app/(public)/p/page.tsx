import type { Metadata } from 'next';
import { PublicPortfolio } from '@/components/portfolio/public-portfolio';

export const metadata: Metadata = {
  title: { absolute: 'Aditya · Portfolio' },
  description: 'Aditya, founder of Social Alchemy Lab. Trying everything in my 20s and logging it in public from Bhubaneswar.',
};

export default function Page() {
  return <PublicPortfolio />;
}
