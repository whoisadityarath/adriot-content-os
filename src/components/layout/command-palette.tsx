'use client';

import { Command } from 'cmdk';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { FileText, Lightbulb, Moon, Plus } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';
import type { ContentPiece, Idea } from '@/types';
import { repos } from '@/lib/data';
import { useUi } from '@/lib/ui-store';
import { ALL_NAV } from './nav';

const itemClass =
  'flex cursor-pointer items-center gap-2 rounded-md px-2 py-2 text-sm aria-selected:bg-muted data-[selected=true]:bg-muted';

export function CommandPalette() {
  const { paletteOpen, setPalette, setNewIdea } = useUi();
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [content, setContent] = useState<ContentPiece[]>([]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setPalette(!useUi.getState().paletteOpen);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setPalette]);

  useEffect(() => {
    if (!paletteOpen) return;
    Promise.all([repos.ideas.list(), repos.content.list()]).then(
      ([i, c]) => {
        setIdeas(i);
        setContent(c);
      },
      () => undefined,
    );
  }, [paletteOpen]);

  const go = (href: string) => {
    setPalette(false);
    router.push(href);
  };

  return (
    <DialogPrimitive.Root open={paletteOpen} onOpenChange={setPalette}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-background/70 backdrop-blur-sm" />
        <DialogPrimitive.Content className="fixed left-1/2 top-[15vh] z-50 w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 overflow-hidden rounded-lg border bg-popover shadow-lg">
          <DialogPrimitive.Title className="sr-only">Search</DialogPrimitive.Title>
          <DialogPrimitive.Description className="sr-only">Search pages, ideas and content</DialogPrimitive.Description>
          <Command label="Search">
            <Command.Input
              placeholder="Search pages, ideas, content…"
              className="h-12 w-full border-b bg-transparent px-4 text-sm outline-none placeholder:text-muted-foreground"
            />
            <Command.List className="max-h-[50vh] overflow-y-auto p-2">
              <Command.Empty className="p-4 text-center text-sm text-muted-foreground">No results.</Command.Empty>
              <Command.Group heading="Actions" className="text-xs text-muted-foreground [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1">
                <Command.Item className={itemClass} onSelect={() => { setPalette(false); setNewIdea(true); }}>
                  <Plus className="size-4" /> New idea
                </Command.Item>
                <Command.Item className={itemClass} onSelect={() => setTheme(resolvedTheme === 'light' ? 'dark' : 'light')}>
                  <Moon className="size-4" /> Toggle theme
                </Command.Item>
              </Command.Group>
              <Command.Group heading="Pages" className="text-xs text-muted-foreground [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1">
                {ALL_NAV.map((n) => (
                  <Command.Item key={n.href} value={`page ${n.label}`} className={itemClass} onSelect={() => go(n.href)}>
                    <n.icon className="size-4" /> {n.label}
                  </Command.Item>
                ))}
              </Command.Group>
              <Command.Group heading="Content" className="text-xs text-muted-foreground [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1">
                {content.slice(0, 40).map((c) => (
                  <Command.Item key={c.id} value={`content ${c.title} ${c.id}`} className={itemClass} onSelect={() => go(`/content/${c.id}`)}>
                    <FileText className="size-4" /> {c.title}
                  </Command.Item>
                ))}
              </Command.Group>
              <Command.Group heading="Ideas" className="text-xs text-muted-foreground [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1">
                {ideas.filter((i) => i.status === 'new').slice(0, 40).map((i) => (
                  <Command.Item key={i.id} value={`idea ${i.title} ${i.id}`} className={itemClass} onSelect={() => go(`/ideas?q=${encodeURIComponent(i.title)}`)}>
                    <Lightbulb className="size-4" /> {i.title}
                  </Command.Item>
                ))}
              </Command.Group>
            </Command.List>
          </Command>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
