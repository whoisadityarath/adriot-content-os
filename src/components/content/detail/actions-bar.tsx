'use client';

import { Archive, CalendarClock, Check, Copy, MessageSquareWarning } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import type { ContentPiece } from '@/types';
import { repos } from '@/lib/data';
import { Button } from '@/components/ui/button';
import { Input, Label, Textarea } from '@/components/ui/primitives';
import { Dialog, DialogContent } from '@/components/ui/overlays';

function toLocalInput(d: Date) {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function RequestChangesDialog({ piece, open, onOpenChange, onDone }: { piece?: ContentPiece; open: boolean; onOpenChange: (o: boolean) => void; onDone?: () => void }) {
  const [note, setNote] = useState('');
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title="Request changes" description="The piece goes back to Editing with your note.">
        <form
          className="space-y-3"
          onSubmit={async (e) => {
            e.preventDefault();
            if (!piece || !note.trim()) return;
            await repos.content.requestChanges(piece.id, note.trim());
            toast('Sent back to Editing');
            setNote('');
            onOpenChange(false);
            onDone?.();
          }}
        >
          <Label htmlFor="rc-note">What should change?</Label>
          <Textarea id="rc-note" autoFocus value={note} onChange={(e) => setNote(e.target.value)} />
          <div className="flex justify-end">
            <Button type="submit" disabled={!note.trim()}>Send</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function ScheduleDialog({ piece, open, onOpenChange }: { piece: ContentPiece; open: boolean; onOpenChange: (o: boolean) => void }) {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(18, 0, 0, 0);
  const [at, setAt] = useState(toLocalInput(tomorrow));
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title="Schedule" description="Scheduling is a manual step. Agents never schedule or publish.">
        <form
          className="space-y-3"
          onSubmit={async (e) => {
            e.preventDefault();
            try {
              await repos.content.schedule(piece.id, new Date(at).toISOString());
              toast.success('Scheduled on all platforms');
              onOpenChange(false);
            } catch (err) {
              toast.error(err instanceof Error ? err.message : 'Could not schedule');
            }
          }}
        >
          <Label htmlFor="sched-at">Date and time</Label>
          <Input id="sched-at" type="datetime-local" value={at} onChange={(e) => setAt(e.target.value)} required />
          <p className="text-xs text-muted-foreground">Fine-tune each platform in the Calendar.</p>
          <div className="flex justify-end">
            <Button type="submit">Schedule</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function ActionsBar({ piece }: { piece: ContentPiece }) {
  const router = useRouter();
  const [changesOpen, setChangesOpen] = useState(false);
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const canApprove = !piece.approvedAt && piece.stage !== 'live' && piece.stage !== 'archived';

  return (
    <div className="flex flex-wrap gap-2">
      <Button size="sm" disabled={!canApprove} onClick={async () => { await repos.content.approve(piece.id); toast.success('Approved'); }}>
        <Check /> {piece.approvedAt ? 'Approved' : 'Approve'}
      </Button>
      <Button size="sm" variant="outline" onClick={() => setChangesOpen(true)} disabled={piece.stage === 'live'}>
        <MessageSquareWarning /> Request changes
      </Button>
      <Button
        size="sm"
        variant="outline"
        onClick={() => setScheduleOpen(true)}
        disabled={!piece.approvedAt || piece.stage === 'live'}
        title={!piece.approvedAt ? 'Approve first' : undefined}
      >
        <CalendarClock /> Schedule
      </Button>
      <Button size="sm" variant="ghost" onClick={async () => { const copy = await repos.content.duplicate(piece.id); router.push(`/content/${copy.id}`); }}>
        <Copy /> Duplicate
      </Button>
      <Button size="sm" variant="ghost" disabled={piece.stage === 'archived'} onClick={async () => { await repos.content.archive(piece.id); toast('Archived'); }}>
        <Archive /> Archive
      </Button>
      <RequestChangesDialog piece={piece} open={changesOpen} onOpenChange={setChangesOpen} />
      <ScheduleDialog key={String(scheduleOpen)} piece={piece} open={scheduleOpen} onOpenChange={setScheduleOpen} />
    </div>
  );
}
