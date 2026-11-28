export const DEFAULT_TIME_ZONE = 'Asia/Kolkata';

const compact = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 });

/** 12400 -> "12.4K". */
export function formatCompact(n: number | undefined | null): string {
  if (n === undefined || n === null || Number.isNaN(n)) return '–';
  return compact.format(n);
}

export function formatPercent(n: number | undefined | null, digits = 1): string {
  if (n === undefined || n === null || Number.isNaN(n)) return '–';
  return `${n.toFixed(digits)}%`;
}

export function formatDelta(n: number): string {
  const sign = n > 0 ? '+' : n < 0 ? '−' : '';
  return `${sign}${formatCompact(Math.abs(n))}`;
}

type DateStyle = 'short' | 'medium' | 'long' | 'time' | 'datetime' | 'weekday';

const styles: Record<DateStyle, Intl.DateTimeFormatOptions> = {
  short: { day: 'numeric', month: 'short' },
  medium: { day: 'numeric', month: 'short', year: 'numeric' },
  long: { weekday: 'long', day: 'numeric', month: 'long' },
  time: { hour: 'numeric', minute: '2-digit' },
  datetime: { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' },
  weekday: { weekday: 'short' },
};

/** Formats a date in the user's time zone (default Asia/Kolkata). */
export function formatDate(
  value: string | Date | undefined,
  style: DateStyle = 'medium',
  timeZone = DEFAULT_TIME_ZONE,
): string {
  if (!value) return '–';
  const d = typeof value === 'string' ? new Date(value) : value;
  if (Number.isNaN(d.getTime())) return '–';
  return new Intl.DateTimeFormat('en-IN', { ...styles[style], timeZone }).format(d);
}

/** "2h ago", "in 3d". */
export function formatRelative(value: string | Date | undefined, now = new Date()): string {
  if (!value) return '–';
  const d = typeof value === 'string' ? new Date(value) : value;
  const diffSec = Math.round((d.getTime() - now.getTime()) / 1000);
  const abs = Math.abs(diffSec);
  const units: [number, string][] = [
    [60, 's'],
    [3600, 'm'],
    [86400, 'h'],
    [604800, 'd'],
    [Infinity, 'w'],
  ];
  const divisors = [1, 60, 3600, 86400, 604800];
  let i = 0;
  while (abs >= units[i][0]) i++;
  if (i === 0) return 'just now';
  const val = Math.floor(abs / divisors[i]);
  const label = `${val}${units[i][1]}`;
  return diffSec < 0 ? `${label} ago` : `in ${label}`;
}

/** Hour of day (0-23) in the user's time zone. */
export function hourInZone(date = new Date(), timeZone = DEFAULT_TIME_ZONE): number {
  const h = new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hourCycle: 'h23', timeZone }).format(
    date,
  );
  return Number(h);
}

export function formatDuration(sec: number | undefined): string {
  if (sec === undefined) return '–';
  const m = Math.floor(sec / 60);
  const s = Math.round(sec % 60);
  return m > 0 ? `${m}:${String(s).padStart(2, '0')}` : `${s}s`;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const units = ['KB', 'MB', 'GB'];
  let v = bytes / 1024;
  let i = 0;
  while (v >= 1024 && i < units.length - 1) {
    v /= 1024;
    i++;
  }
  return `${v.toFixed(1)} ${units[i]}`;
}
