import type { Metadata } from 'next';
import { Suspense } from 'react';
import { AnalyticsOverview } from '@/components/analytics/analytics-overview';

export const metadata: Metadata = { title: 'Analytics' };

export default function Page() {
  return (
    <Suspense>
      <AnalyticsOverview />
    </Suspense>
  );
}
