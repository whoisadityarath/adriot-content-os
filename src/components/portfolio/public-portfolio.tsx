'use client';

import { Mail } from 'lucide-react';
import { useContentList, usePortfolio, useSnapshots } from '@/hooks/use-data';
import { latestByPlatform } from '@/lib/analytics';
import { PLATFORM_IDS, PLATFORMS } from '@/lib/constants';
import { formatCompact } from '@/lib/utils/format';
import { Logo } from '@/components/layout/logo';
import { ThemeToggle } from '@/components/layout/theme-toggle';
import { Skeleton } from '@/components/ui/primitives';
import { Thumb } from '@/components/content/content-card';
import { PlatformBadge } from '@/components/common/badges';

const SECTION_TITLE = { featured: 'Featured work', videos: 'Videos', writing: 'Writing', results: 'Results' } as const;

export function PublicPortfolio() {
  const portfolio = usePortfolio();
  const content = useContentList();
  const snaps = useSnapshots({ preset: '90d' });

  const latest = snaps.data ? latestByPlatform(snaps.data) : undefined;
  const followers = latest ? PLATFORM_IDS.reduce((s, p) => s + (latest[p]?.followers ?? 0), 0) : undefined;
  const views = snaps.data?.reduce((s, x) => s + x.views, 0);
  const visible = (portfolio.data ?? []).filter((i) => i.visible);
  const ready = portfolio.data && content.data;

  return (
    <div className="min-h-dvh">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-4 py-5">
        <Logo />
        <ThemeToggle />
      </header>
      <main className="mx-auto max-w-5xl px-4 pb-16">
        <section className="py-12 md:py-20">
          <p className="text-sm text-muted-foreground">Aditya · Founder, Social Alchemy Lab</p>
          <h1 className="mt-3 max-w-3xl text-3xl font-semibold tracking-tight md:text-5xl">Making better creative work, faster, with AI — built in public.</h1>
          <ul className="mt-6 flex flex-wrap gap-2" aria-label="Social links">
            {PLATFORMS.map((p) => (
              <li key={p.id}>
                <a href="#" className="inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-sm hover:bg-muted" aria-label={`${p.label} (link coming soon)`}>
                  <PlatformBadge platform={p.id} /> {p.label}
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section aria-label="Stats" className="grid grid-cols-2 gap-4 border-y py-6 md:grid-cols-3">
          <div><p className="text-2xl font-semibold tabular-nums">{followers !== undefined ? formatCompact(followers) : '…'}</p><p className="text-sm text-muted-foreground">Followers across platforms</p></div>
          <div><p className="text-2xl font-semibold tabular-nums">{views !== undefined ? formatCompact(views) : '…'}</p><p className="text-sm text-muted-foreground">Views in 90 days</p></div>
          <div><p className="text-2xl font-semibold tabular-nums">{visible.length || '…'}</p><p className="text-sm text-muted-foreground">Featured projects</p></div>
        </section>

        {!ready ? (
          <div className="mt-10 grid gap-6 sm:grid-cols-2">{Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="aspect-video" />)}</div>
        ) : (
          (Object.keys(SECTION_TITLE) as (keyof typeof SECTION_TITLE)[]).map((section) => {
            const items = visible.filter((i) => i.section === section);
            if (!items.length) return null;
            return (
              <section key={section} className="mt-12">
                <h2 className="mb-4 text-xl font-semibold">{SECTION_TITLE[section]}</h2>
                <div className="grid gap-6 sm:grid-cols-2">
                  {items.map((item) => {
                    const piece = content.data!.find((c) => c.id === item.contentId);
                    if (!piece) return null;
                    const views = piece.versions.reduce((s, v) => s + (v.metrics?.views ?? 0), 0);
                    return (
                      <article key={item.contentId}>
                        <Thumb src={piece.thumbUrl} alt={piece.title} className="aspect-video w-full" />
                        <h3 className="mt-3 font-medium">{piece.title}</h3>
                        {item.blurb && <p className="mt-1 text-sm text-muted-foreground">{item.blurb}</p>}
                        {views > 0 && <p className="mt-1 text-xs text-muted-foreground">{formatCompact(views)} views</p>}
                      </article>
                    );
                  })}
                </div>
              </section>
            );
          })
        )}

        <section id="contact" className="mt-16 rounded-lg border p-8 text-center">
          <h2 className="text-xl font-semibold">Work with Aditya</h2>
          <p className="mt-2 text-sm text-muted-foreground">Brand films, AI production and creative strategy.</p>
          <a href="#contact" className="mt-4 inline-flex h-10 items-center gap-2 rounded-md bg-accent px-6 text-sm font-medium text-accent-foreground hover:bg-accent/90">
            <Mail className="size-4" /> Get in touch
          </a>
          <p className="mt-2 text-xs text-muted-foreground">Contact email to be added.</p>
        </section>
      </main>
    </div>
  );
}
