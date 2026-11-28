'use client';

import { useCallback, useEffect, useRef, useState, type DependencyList } from 'react';
import { onDataChange } from '@/lib/data';

export interface QueryResult<T> {
  data: T | undefined;
  error: Error | undefined;
  /** True only for the first load (show skeletons). */
  loading: boolean;
  reload: () => void;
}

/** Runs an async repo call, re-runs when deps change or any data changes. */
export function useRepoQuery<T>(fn: () => Promise<T>, deps: DependencyList): QueryResult<T> {
  const [data, setData] = useState<T>();
  const [error, setError] = useState<Error>();
  const [loaded, setLoaded] = useState(false);
  const [tick, setTick] = useState(0);
  const fnRef = useRef(fn);
  const key = JSON.stringify(deps);

  useEffect(() => {
    fnRef.current = fn;
  });

  useEffect(() => {
    let alive = true;
    fnRef.current().then(
      (d) => {
        if (!alive) return;
        setData(d);
        setLoaded(true);
        setError(undefined);
      },
      (e: unknown) => {
        if (!alive) return;
        setError(e instanceof Error ? e : new Error(String(e)));
      },
    );
    return () => {
      alive = false;
    };
  }, [key, tick]);

  useEffect(() => onDataChange(() => setTick((t) => t + 1)), []);

  const reload = useCallback(() => {
    setError(undefined);
    setTick((t) => t + 1);
  }, []);

  return { data, error, loading: !loaded && !error, reload };
}
