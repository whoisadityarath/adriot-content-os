import { AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';
import type { QAReport } from '@/types';
import { formatDate } from '@/lib/utils/format';
import { ScoreBadge } from '@/components/common/badges';

export const QA_ICON = {
  pass: <CheckCircle2 className="size-4 text-success" aria-label="Pass" />,
  warn: <AlertTriangle className="size-4 text-warning" aria-label="Warning" />,
  fail: <XCircle className="size-4 text-danger" aria-label="Fail" />,
};

export function QAChecklist({ report, compact = false }: { report: QAReport; compact?: boolean }) {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 text-sm">
        <span className="font-medium">Brand QA score</span>
        <ScoreBadge score={report.score} />
        {!compact && <span className="text-xs text-muted-foreground">{formatDate(report.createdAt, 'datetime')}</span>}
      </div>
      <ul className="divide-y rounded-md border">
        {report.checks.map((c) => (
          <li key={c.rule} className="flex gap-3 p-3 text-sm">
            <span className="mt-0.5">{QA_ICON[c.result]}</span>
            <div>
              <p>{c.rule}</p>
              {c.note && <p className="text-xs text-muted-foreground">{c.note}</p>}
              {c.fix && c.result !== 'pass' && !compact && <p className="mt-1 text-xs"><span className="font-medium">Fix:</span> {c.fix}</p>}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
