'use client';

import { Plus, X } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/primitives';

/** Editable list of short strings shown as chips. */
export function ListEditor({ items, onChange, label, placeholder }: { items: string[]; onChange: (items: string[]) => void; label: string; placeholder?: string }) {
  const [value, setValue] = useState('');
  return (
    <div className="space-y-2">
      <ul className="flex flex-wrap gap-1.5" aria-label={label}>
        {items.map((item, i) => (
          <li key={`${item}-${i}`} className="inline-flex items-center gap-1 rounded-md border bg-muted/50 py-0.5 pl-2 pr-0.5 text-sm">
            {item}
            <button type="button" className="rounded-sm p-0.5 text-muted-foreground hover:text-danger" aria-label={`Remove ${item}`} onClick={() => onChange(items.filter((_, j) => j !== i))}>
              <X className="size-3.5" />
            </button>
          </li>
        ))}
      </ul>
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (!value.trim()) return;
          onChange([...items, value.trim()]);
          setValue('');
        }}
      >
        <Input aria-label={`Add to ${label}`} placeholder={placeholder ?? 'Add…'} value={value} onChange={(e) => setValue(e.target.value)} className="max-w-xs" />
        <Button type="submit" variant="outline" size="icon" aria-label="Add"><Plus /></Button>
      </form>
    </div>
  );
}
