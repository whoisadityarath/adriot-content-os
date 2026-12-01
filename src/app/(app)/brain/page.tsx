import type { Metadata } from 'next';
import { BrainView } from '@/components/brain/brain-view';

export const metadata: Metadata = { title: 'Brain' };

export default function Page() {
  return <BrainView />;
}
