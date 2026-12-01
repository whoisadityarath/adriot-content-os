'use client';

import { Mail } from 'lucide-react';
import { useActiveWorkspace, useContentList, usePortfolio, useSnapshots } from '@/hooks/use-data';
import { latestByPlatform } from '@/lib/analytics';
import { PLATFORM_IDS, PLATFORMS } from '@/lib/constants';
import { formatCompact } from '@/lib/utils/format';
import { Logo, Underline } from '@/components/layout/logo';
import { ThemeToggle } from '@/components/layout/theme-toggle';
import { Skeleton } from '@/components/ui/primitives';
import { Thumb } from '@/components/content/content-card';
import { PlatformBadge } from '@/components/common/badges';

const SECTION_TITLE = { featured: 'Featured work', videos: 'Videos', writing: 'Writing', results: 'Results' } as const;

export function PublicPortfolio() {
  const portfolio = usePortfolio();
  const content = useContentList();
  const snaps = useSnapshots({ preset: '90d' });
  const workspace = useActiveWorkspace().data;
  const demo = !workspace || workspace.kind === 'demo';

  const latest = snaps.data ? latestByPlatform(snaps.data) : undefined;
  const followers = latest ? PLATFORM_IDS.reduce((s, p) => s + (latest[p]?.followers ?? 0), 0) : undefined;
  const views = snaps.data?.reduce((s, x) => s + x.views, 0);
  const visible = (portfolio.data ?? []).filter((i) => i.visible);
  const ready = portfolio.data && content.data;

  return (
    <div className="min-h-dvh">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-4 py-5">
        {demo ? <Logo /> : <span className="text-lg font-bold tracking-tight">{workspace.name}</span>}
        <ThemeToggle />
      </header>
      <main className="mx-auto max-w-5xl px-4 pb-16">
        <section className="py-12 md:py-20">
          {demo ? (
            <>
              <p className="font-mono text-xs uppercase tracking-wide text-muted-foreground">Aditya · Founder, Social Alchemy Lab · Bhubaneswar</p>
              <h1 className="mt-4 max-w-3xl text-3xl font-bold leading-tight tracking-tight md:text-5xl">
                I’m trying everything in my 20s so you can see what <Underline>actually works.</Underline>
              </h1>
              <p className="mt-4 font-serif text-xl italic text-muted-foreground md:text-2xl">Logging everything I try in my 20s.</p>
            </>
          ) : (
            <>
              <p className="font-mono text-xs uppercase tracking-wide text-muted-foreground">Portfolio</p>
              <h1 className="mt-4 max-w-3xl text-3xl font-bold leading-tight tracking-tight md:text-5xl">{workspace.name}</h1>
              {workspace.description && <p className="mt-4 max-w-2xl text-lg text-muted-foreground">{workspace.description}</p>}
            </>
          )}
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
          <div><p className="font-mono text-2xl font-medium tabular-nums">{followers !== undefined ? formatCompact(followers) : '…'}</p><p className="text-sm text-muted-foreground">Followers across platforms</p></div>
          <div><p className="font-mono text-2xl font-medium tabular-nums">{views !== undefined ? formatCompact(views) : '…'}</p><p className="text-sm text-muted-foreground">Views in 90 days</p></div>
          <div><p className="font-mono text-2xl font-medium tabular-nums">{portfolio.data ? visible.length : '…'}</p><p className="text-sm text-muted-foreground">Featured projects</p></div>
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
                        {views > 0 && <p className="mt-1 font-mono text-xs text-muted-foreground">{formatCompact(views)} views</p>}
                      </article>
                    );
                  })}
                </div>
              </section>
            );
          })
        )}

        <section id="contact" className="mt-16 rounded-lg border p-8 text-center">
          <h2 className="text-xl font-semibold">{demo ? 'Work with Social Alchemy Lab' : `Work with ${workspace.name}`}</h2>
          {demo && <p className="mt-2 text-sm text-muted-foreground">AI creative studio from Bhubaneswar: brand films, AI production and content systems.</p>}
          <a href="#contact" className="mt-4 inline-flex h-10 items-center gap-2 rounded-md bg-foreground px-6 text-sm font-medium text-background hover:bg-foreground/85">
            <Mail className="size-4" /> Get in touch
          </a>
          <p className="mt-2 text-xs text-muted-foreground">Contact email to be added.</p>
        </section>
      </main>
    </div>
  );
}
