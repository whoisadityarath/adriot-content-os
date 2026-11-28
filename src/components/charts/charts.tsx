'use client';

// Recharts-based charts. Import these through ./lazy so they load on demand.
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { Platform } from '@/types';
import { platformMeta } from '@/lib/constants';
import { tokenColor } from '@/lib/utils/cn';
import { formatCompact } from '@/lib/utils/format';

const axis = { stroke: tokenColor('muted-foreground'), fontSize: 11, tickLine: false, axisLine: false } as const;
const grid = <CartesianGrid stroke={tokenColor('border')} strokeDasharray="3 3" vertical={false} />;
const tooltipStyle = {
  contentStyle: { background: tokenColor('popover'), border: `1px solid ${tokenColor('border')}`, borderRadius: 8, fontSize: 12 },
  labelStyle: { color: tokenColor('foreground') },
};
const shortDate = (d: string) => d.slice(5);

export function Sparkline({ data, color = 'accent' }: { data: number[]; color?: string }) {
  const rows = data.map((v, i) => ({ i, v }));
  return (
    <ResponsiveContainer width="100%" height={36}>
      <AreaChart data={rows} margin={{ top: 2, bottom: 2, left: 0, right: 0 }}>
        <Area type="monotone" dataKey="v" stroke={tokenColor(color)} fill={tokenColor(color, 0.15)} strokeWidth={1.5} isAnimationActive={false} />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function GrowthChart({ data, platforms, height = 260 }: { data: Record<string, number | string>[]; platforms: Platform[]; height?: number }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        {grid}
        <XAxis dataKey="date" tickFormatter={shortDate} {...axis} minTickGap={24} />
        <YAxis tickFormatter={(v) => formatCompact(v)} {...axis} width={44} />
        <Tooltip {...tooltipStyle} formatter={(v) => formatCompact(Number(v))} />
        <Legend wrapperStyle={{ fontSize: 12 }} />
        {platforms.map((p) => (
          <Line key={p} type="monotone" dataKey={p} name={platformMeta(p).label} stroke={tokenColor(platformMeta(p).token)} dot={false} strokeWidth={2} />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}

export function TotalsChart({ data }: { data: { date: string; views: number; engagements: number; rate: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <LineChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        {grid}
        <XAxis dataKey="date" tickFormatter={shortDate} {...axis} minTickGap={24} />
        <YAxis yAxisId="l" tickFormatter={(v) => formatCompact(v)} {...axis} width={44} />
        <YAxis yAxisId="r" orientation="right" tickFormatter={(v) => `${v}%`} {...axis} width={36} />
        <Tooltip {...tooltipStyle} />
        <Legend wrapperStyle={{ fontSize: 12 }} />
        <Line yAxisId="l" type="monotone" dataKey="views" name="Views" stroke={tokenColor('accent')} dot={false} strokeWidth={2} />
        <Line yAxisId="l" type="monotone" dataKey="engagements" name="Engagements" stroke={tokenColor('pillar-2')} dot={false} strokeWidth={2} />
        <Line yAxisId="r" type="monotone" dataKey="rate" name="Eng. rate %" stroke={tokenColor('pillar-3')} dot={false} strokeWidth={1.5} strokeDasharray="4 3" />
      </LineChart>
    </ResponsiveContainer>
  );
}

export function BarBreakdown({ data, label }: { data: { name: string; value: number }[]; label: string }) {
  return (
    <ResponsiveContainer width="100%" height={Math.max(160, data.length * 36)}>
      <BarChart data={data} layout="vertical" margin={{ top: 0, right: 16, left: 0, bottom: 0 }}>
        <XAxis type="number" tickFormatter={(v) => formatCompact(v)} {...axis} />
        <YAxis type="category" dataKey="name" {...axis} width={150} />
        <Tooltip {...tooltipStyle} cursor={{ fill: tokenColor('muted') }} formatter={(v) => formatCompact(Number(v))} />
        <Bar dataKey="value" name={label} fill={tokenColor('accent')} radius={[0, 4, 4, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function RetentionChart({ data }: { data: { t: number; pct: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        {grid}
        <XAxis dataKey="t" tickFormatter={(v) => `${v}%`} {...axis} />
        <YAxis domain={[0, 100]} tickFormatter={(v) => `${v}%`} {...axis} width={40} />
        <Tooltip {...tooltipStyle} formatter={(v) => `${v}% watching`} labelFormatter={(l) => `${l}% through video`} />
        <Area type="monotone" dataKey="pct" stroke={tokenColor('platform-yt')} fill={tokenColor('platform-yt', 0.15)} strokeWidth={2} />
      </AreaChart>
    </ResponsiveContainer>
  );
}
