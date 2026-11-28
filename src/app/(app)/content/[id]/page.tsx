import type { Metadata } from 'next';
import { ContentDetail } from '@/components/content/detail/content-detail';

export const metadata: Metadata = { title: 'Content' };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ContentDetail id={id} />;
}
