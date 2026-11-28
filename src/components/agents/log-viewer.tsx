'use client';

import { useEffect, useRef, useState } from 'react';
import type { LogLine } from '@/types';
import { cn } from '@/lib/utils/cn';
import { Select } from '@/components/ui/primitives';

const levelClass = { info: 'text-muted-foreground', warn: 'text-warning', error: 'text-danger' };

export function LogViewer({ logs, live = false, className }: { logs: LogLine[]; live?: boolean; className?: string }) {
  const [level, setLevel] = useState<'all' | LogLine['level']>('all');
  const end = useRef<HTMLDivElement>(null);
  const shown = logs.filter((l) => level === 'all' || l.level === level);

  useEffect(() => {
    if (live) end.current?.scrollIntoView({ block: 'nearest' });
  }, [logs.length, live]);

  return (
    <div className={className}>
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="text-xs text-muted-foreground">{logs.length} lines</span>
        <Select aria-label="Log level" className="h-8 w-28 text-xs" value={level} onChange={(e) => setLevel(e.target.value as typeof level)}>
          <option value="all">All levels</option>
          <option value="info">Info</option>
          <option value="warn">Warn</option>
          <option value="error">Error</option>
        </Select>
      </div>
      <div className="max-h-72 overflow-y-auto rounded-md border bg-muted/40 p-3 font-mono text-xs" role="log" aria-live={live ? 'polite' : 'off'}>
        {shown.length === 0 && <p className="text-muted-foreground">No log lines.</p>}
        {shown.map((l, i) => (
          <p key={`${l.t}-${i}`} className="whitespace-pre-wrap">
            <span className="text-muted-foreground">{new Date(l.t).toLocaleTimeString('en-IN', { hour12: false })}</span>{' '}
            <span className={cn('uppercase', levelClass[l.level])}>{l.level.padEnd(5)}</span> {l.msg}
          </p>
        ))}
        <div ref={end} />
      </div>
    </div>
  );
}
