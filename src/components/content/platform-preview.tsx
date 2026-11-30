import { Heart, MessageCircle, Play, Repeat2, Send, ThumbsUp } from 'lucide-react';
import type { PlatformVersion } from '@/types';
import { Thumb } from './content-card';

/** Lightweight mock previews of how a post looks on each platform. */
export function PlatformPreview({ version, title, thumbUrl }: { version: PlatformVersion; title: string; thumbUrl?: string }) {
  const caption = version.caption;
  const tags = version.hashtags.map((h) => `#${h}`).join(' ');

  if (version.platform === 'instagram') {
    return (
      <div className="mx-auto w-56 overflow-hidden rounded-xl border bg-card">
        <div className="relative aspect-[9/16]">
          <Thumb src={thumbUrl} alt="" className="absolute inset-0 rounded-none" />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-background/90 to-transparent p-3 text-xs">
            <p className="font-semibold">adriot</p>
            <p className="line-clamp-3">{caption}</p>
            {tags && <p className="mt-1 text-muted-foreground">{tags}</p>}
          </div>
          <div className="absolute bottom-16 right-2 flex flex-col gap-3 text-foreground">
            <Heart className="size-4" /> <MessageCircle className="size-4" /> <Send className="size-4" />
          </div>
        </div>
      </div>
    );
  }

  if (version.platform === 'youtube') {
    return (
      <div className="w-72 max-w-full">
        <div className="relative">
          <Thumb src={thumbUrl} alt="" className="aspect-video w-full" />
          <Play className="absolute left-1/2 top-1/2 size-8 -translate-x-1/2 -translate-y-1/2 text-foreground" />
        </div>
        <p className="mt-2 line-clamp-2 text-sm font-medium">{title}</p>
        <p className="text-xs text-muted-foreground">Adriot · {version.kind === 'short' ? 'Short' : 'Video'}</p>
      </div>
    );
  }

  if (version.platform === 'linkedin') {
    return (
      <div className="w-80 max-w-full rounded-lg border bg-card p-3 text-sm">
        <div className="mb-2 flex items-center gap-2">
          <span className="flex size-8 items-center justify-center rounded-full bg-foreground text-xs font-bold text-background">A</span>
          <div>
            <p className="text-xs font-semibold">Aditya</p>
            <p className="text-[11px] text-muted-foreground">Founder, Social Alchemy Lab</p>
          </div>
        </div>
        <p className="line-clamp-6 whitespace-pre-line text-xs">{caption}</p>
        {tags && <p className="mt-1 text-xs text-muted-foreground">{tags}</p>}
        <Thumb src={thumbUrl} alt="" className="mt-2 aspect-[4/5] w-full" />
        <div className="mt-2 flex gap-4 text-xs text-muted-foreground">
          <ThumbsUp className="size-3.5" /> <MessageCircle className="size-3.5" /> <Repeat2 className="size-3.5" />
        </div>
      </div>
    );
  }

  const posts = caption.split(/\n\s*\n/).filter(Boolean);
  return (
    <ol className="w-80 max-w-full space-y-2">
      {posts.map((p, i) => (
        <li key={i} className="rounded-lg border bg-card p-3 text-xs">
          <p className="mb-1 font-semibold">Adriot <span className="font-normal text-muted-foreground">@adriot</span></p>
          <p className="whitespace-pre-line">{p}</p>
        </li>
      ))}
    </ol>
  );
}
