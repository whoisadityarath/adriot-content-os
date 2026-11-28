import { tokenColor } from '@/lib/utils/cn';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/** Weekday × hour grid. Values are relative (0–100+). */
export function Heatmap({ data }: { data: number[][] }) {
  const max = Math.max(1, ...data.flat());
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[560px] border-separate border-spacing-0.5 text-[10px]" aria-label="Engagement by weekday and hour">
        <thead>
          <tr>
            <th className="w-8" />
            {Array.from({ length: 24 }, (_, h) => (
              <th key={h} className="font-normal text-muted-foreground">{h % 3 === 0 ? h : ''}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, d) => (
            <tr key={d}>
              <th className="pr-1 text-left font-normal text-muted-foreground">{DAYS[d]}</th>
              {row.map((v, h) => (
                <td
                  key={h}
                  title={`${DAYS[d]} ${h}:00 · ${Math.round((v / max) * 100)}`}
                  className="h-5 rounded-sm"
                  style={{ backgroundColor: tokenColor('accent', Math.max(0.05, v / max)) }}
                />
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
