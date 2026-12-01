'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { repos } from '@/lib/data';
import { Button } from '@/components/ui/button';
import { Input, Label, Textarea } from '@/components/ui/primitives';
import { Dialog, DialogContent } from '@/components/ui/overlays';

const schema = z.object({
  name: z.string().trim().min(2, 'Enter the client or brand name.').max(60),
  description: z.string().max(200).optional(),
});
type FormValues = z.infer<typeof schema>;

/** Creates an empty workspace (all features, no content) and opens it. */
export function NewWorkspaceDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const router = useRouter();
  const form = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { name: '', description: '' } });
  const errors = form.formState.errors;

  const onSubmit = form.handleSubmit(async (v) => {
    const ws = await repos.workspaces.create({ name: v.name, description: v.description });
    toast.success(`${ws.name} is ready. Start with the Brand Brain.`);
    form.reset();
    onOpenChange(false);
    router.push('/brand');
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title="New workspace" description="A new content OS for a client or brand. Every feature is included; the content starts empty.">
        <form onSubmit={onSubmit} className="space-y-3">
          <div className="space-y-1">
            <Label htmlFor="ws-name">Client or brand name</Label>
            <Input id="ws-name" autoFocus placeholder="e.g. Kalinga Coffee" {...form.register('name')} aria-invalid={!!errors.name} />
            {errors.name && <p className="text-xs text-danger">{errors.name.message}</p>}
          </div>
          <div className="space-y-1">
            <Label htmlFor="ws-desc">What they do (optional)</Label>
            <Textarea id="ws-desc" className="min-h-16" placeholder="One line about the brand." {...form.register('description')} />
          </div>
          <div className="flex justify-end">
            <Button type="submit" disabled={form.formState.isSubmitting}>Create workspace</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
