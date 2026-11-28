import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { PlatformAnalytics } from '@/components/analytics/platform-analytics';
import { isPlatform, PLATFORM_IDS, platformMeta } from '@/lib/constants';

type Props = { params: Promise<{ platform: string }> };

export function generateStaticParams() {
  return PLATFORM_IDS.map((platform) => ({ platform }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { platform } = await params;
  return { title: isPlatform(platform) ? `${platformMeta(platform).label} analytics` : 'Analytics' };
}

export default async function Page({ params }: Props) {
  const { platform } = await params;
  if (!isPlatform(platform)) notFound();
  return (
    <Suspense>
      <PlatformAnalytics platform={platform} />
    </Suspense>
  );
}
