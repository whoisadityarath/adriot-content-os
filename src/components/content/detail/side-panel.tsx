'use client';

import { useState } from 'react';
import type { ContentPiece } from '@/types';
import { repos } from '@/lib/data';
import { formatRelative } from '@/lib/utils/format';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/primitives';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/controls';
import { OwnerAvatar, ownerName } from '@/components/common/badges';

export function SidePanel({ piece }: { piece: ContentPiece }) {
  const [body, setBody] = useState('');
  return (
    <Tabs defaultValue="comments">
      <TabsList className="mb-3">
        <TabsTrigger value="comments">Comments ({piece.comments.length})</TabsTrigger>
        <TabsTrigger value="activity">Activity</TabsTrigger>
      </TabsList>
      <TabsContent value="comments" className="space-y-3">
        <ul className="space-y-3">
          {piece.comments.length === 0 && <li className="text-sm text-muted-foreground">No comments yet.</li>}
          {piece.comments.map((c) => (
            <li key={c.id} className="flex gap-2 text-sm">
              <OwnerAvatar owner={c.author} />
              <div>
                <p className="text-xs">
                  <span className="font-medium">{ownerName(c.author)}</span>{' '}
                  <span className="text-muted-foreground">{formatRelative(c.createdAt)}</span>
                </p>
                <p className="mt-0.5">{c.body}</p>
              </div>
            </li>
          ))}
        </ul>
        <form
          className="space-y-2"
          onSubmit={async (e) => {
            e.preventDefault();
            if (!body.trim()) return;
            await repos.content.addComment(piece.id, body.trim());
            setBody('');
          }}
        >
          <Textarea aria-label="Add a comment" placeholder="Add a comment…" value={body} onChange={(e) => setBody(e.target.value)} />
          <Button type="submit" size="sm" disabled={!body.trim()}>Comment</Button>
        </form>
      </TabsContent>
      <TabsContent value="activity">
        <ol className="space-y-3 border-l pl-4">
          {piece.activity.map((a) => (
            <li key={a.id} className="relative text-sm">
              <span className="absolute -left-[21px] top-1.5 size-2 rounded-full bg-border" aria-hidden />
              <p>{a.text}</p>
              <p className="text-xs text-muted-foreground">{ownerName(a.actor)} · {formatRelative(a.createdAt)}</p>
            </li>
          ))}
        </ol>
      </TabsContent>
    </Tabs>
  );
}
