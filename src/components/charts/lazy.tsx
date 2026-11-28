'use client';

import dynamic from 'next/dynamic';
import { Skeleton } from '@/components/ui/primitives';

// Charts load lazily (client only) so pages render fast and without layout shift.
const box = (h: number) => {
  const Loading = () => <Skeleton style={{ height: h }} className="w-full" />;
  return Loading;
};

export const Sparkline = dynamic(() => import('./charts').then((m) => m.Sparkline), { ssr: false, loading: box(36) });
export const GrowthChart = dynamic(() => import('./charts').then((m) => m.GrowthChart), { ssr: false, loading: box(260) });
export const TotalsChart = dynamic(() => import('./charts').then((m) => m.TotalsChart), { ssr: false, loading: box(260) });
export const BarBreakdown = dynamic(() => import('./charts').then((m) => m.BarBreakdown), { ssr: false, loading: box(180) });
export const RetentionChart = dynamic(() => import('./charts').then((m) => m.RetentionChart), { ssr: false, loading: box(220) });
