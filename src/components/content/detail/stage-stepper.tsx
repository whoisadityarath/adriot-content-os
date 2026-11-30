'use client';

import { Check } from 'lucide-react';
import { toast } from 'sonner';
import type { ContentPiece, Stage } from '@/types';
import { repos } from '@/lib/data';
import { STAGES } from '@/lib/constants';
import { cn } from '@/lib/utils/cn';

export function StageStepper({ piece }: { piece: ContentPiece }) {
  const current = STAGES.findIndex((s) => s.id === piece.stage);
  const move = async (stage: Stage) => {
    try {
      await repos.content.moveStage(piece.id, stage);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Could not move');
    }
  };
  return (
    <nav aria-label="Stage">
      <ol className="flex gap-1 overflow-x-auto lg:flex-col">
        {STAGES.map((s, i) => {
          const done = i < current;
          const active = i === current;
          return (
            <li key={s.id}>
              <button
                type="button"
                onClick={() => move(s.id)}
                aria-current={active ? 'step' : undefined}
                className={cn(
                  'flex w-full items-center gap-2 whitespace-nowrap rounded-md px-2 py-1.5 text-left text-xs hover:bg-muted',
                  active && 'bg-muted font-semibold text-foreground',
                  !active && !done && 'text-muted-foreground',
                )}
              >
                <span
                  className={cn(
                    'flex size-5 shrink-0 items-center justify-center rounded-full border text-[10px]',
                    done && 'border-success bg-success text-background',
                    active && 'border-2 border-accent',
                  )}
                >
                  {done ? <Check className="size-3" /> : i + 1}
                </span>
                {s.label}
              </button>
            </li>
          );
        })}
      </ol>
      {piece.stage === 'archived' && <p className="mt-2 text-xs text-muted-foreground">Archived. Pick a stage to restore.</p>}
    </nav>
  );
}
