/** Deterministic random helpers so seeds are identical on every run. */
export function createRng(seed: number) {
  let s = seed >>> 0;
  const next = () => {
    // mulberry32
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const int = (min: number, max: number) => Math.floor(next() * (max - min + 1)) + min;
  const pick = <T>(arr: readonly T[]): T => arr[Math.floor(next() * arr.length)];
  const some = <T>(arr: readonly T[], min = 1, max = arr.length): T[] => {
    const n = int(min, max);
    const copy = [...arr];
    const out: T[] = [];
    while (out.length < n && copy.length) out.push(copy.splice(Math.floor(next() * copy.length), 1)[0]);
    return out;
  };
  let idCounter = 0;
  const id = (prefix: string) => `${prefix}_${(++idCounter).toString(36)}${int(100, 999)}`;
  return { next, int, pick, some, id };
}

export type Rng = ReturnType<typeof createRng>;

export const DAY = 86_400_000;

/** Seeds are generated relative to the start of today, so "last 7 days" always has data. */
export function seedNow(): number {
  const d = new Date();
  d.setMinutes(0, 0, 0);
  return d.getTime();
}

export const iso = (ms: number) => new Date(ms).toISOString();
