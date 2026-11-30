import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ExperimentLog } from '@/components/log/experiment-log';

export const metadata: Metadata = { title: 'The Log' };

export default function Page() {
  return (
    <Suspense>
      <ExperimentLog />
    </Suspense>
  );
}
