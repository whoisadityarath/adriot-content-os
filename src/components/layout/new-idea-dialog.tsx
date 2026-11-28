'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { repos } from '@/lib/data';
import { useUi } from '@/lib/ui-store';
import { Button } from '@/components/ui/button';
import { Input, Label, Textarea } from '@/components/ui/primitives';
import { Dialog, DialogContent } from '@/components/ui/overlays';

const schema = z.object({
  title: z.string().trim().min(3, 'Give the idea a title (3+ characters).').max(120),
  notes: z.string().max(1000).optional(),
});
type FormValues = z.infer<typeof schema>;

export function NewIdeaDialog() {
  const { newIdeaOpen, setNewIdea } = useUi();
  const form = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { title: '', notes: '' } });

  const onSubmit = form.handleSubmit(async (values) => {
    await repos.ideas.create({ title: values.title, notes: values.notes || undefined });
    toast.success('Idea added to the Idea Bank');
    form.reset();
    setNewIdea(false);
  });

  return (
    <Dialog open={newIdeaOpen} onOpenChange={setNewIdea}>
      <DialogContent title="New idea" description="Quick capture. The Strategist will score it.">
        <form onSubmit={onSubmit} className="space-y-3">
          <div className="space-y-1">
            <Label htmlFor="idea-title">Title</Label>
            <Input id="idea-title" autoFocus {...form.register('title')} aria-invalid={!!form.formState.errors.title} />
            {form.formState.errors.title && <p className="text-xs text-danger">{form.formState.errors.title.message}</p>}
          </div>
          <div className="space-y-1">
            <Label htmlFor="idea-notes">Notes</Label>
            <Textarea id="idea-notes" {...form.register('notes')} />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setNewIdea(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={form.formState.isSubmitting}>
              Add idea
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
