import type { Metadata } from 'next';
import { BrandBrain } from '@/components/brand/brand-brain';

export const metadata: Metadata = { title: 'Brand Brain' };

export default function Page() {
  return <BrandBrain />;
}
