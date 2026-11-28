import type { Metadata } from 'next';
import { Suspense } from 'react';
import { IdeaBank } from '@/components/ideas/idea-bank';

export const metadata: Metadata = { title: 'Idea Bank' };

export default function Page() {
  return (
    <Suspense>
      <IdeaBank />
    </Suspense>
  );
}
