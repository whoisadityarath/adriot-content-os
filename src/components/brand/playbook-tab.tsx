'use client';

import { Check } from 'lucide-react';
import type { BrandBrain } from '@/types';
import { platformMeta } from '@/lib/constants';
import { RichText } from '@/components/common/rich-text';
import { PlatformBadge } from '@/components/common/badges';
import { tableClass } from '@/components/ui/primitives';
import { useActiveWorkspace } from '@/hooks/use-data';
import { ListEditor } from './list-editor';
import { Section } from './identity-tabs';
import type { SaveBrand } from './brand-brain';

type TabProps = { brand: BrandBrain; save: SaveBrand };

/** How content gets made, what each platform is for, repurposing and the brand test. */
export function PlaybookTab({ brand, save }: TabProps) {
  const testName = `The ${useActiveWorkspace().data?.name ?? 'brand'} test`;
  const pb = brand.playbook;
  const setPlaybook = (patch: Partial<BrandBrain['playbook']>, note: string) => save({ playbook: { ...pb, ...patch } }, note);

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="lg:col-span-2">
        <Section title={`${testName} (before anything goes out)`}>
          <ul className="mb-4 space-y-1.5">
            {pb.adriotTest.map((q) => (
              <li key={q} className="flex items-start gap-2 text-sm">
                <span className="mt-0.5 inline-flex size-4 shrink-0 items-center justify-center rounded-sm border" aria-hidden>
                  <Check className="size-3 text-muted-foreground" />
                </span>
                {q}
              </li>
            ))}
          </ul>
          <p className="mb-2 text-xs text-muted-foreground">Brand QA runs these questions on every draft. If a piece breaks a don’t, it does not go out.</p>
          <ListEditor label={`${testName} questions`} items={pb.adriotTest} onChange={(adriotTest) => setPlaybook({ adriotTest }, `Edited ${testName}`)} />
        </Section>
      </div>

      <div className="lg:col-span-2">
        <Section title="How content gets made (packaging comes before the script)">
          <ol className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {pb.process.map((step, i) => (
              <li key={step.id} className="rounded-md border p-3">
                <p className="mb-1 text-sm font-semibold">{step.title}</p>
                <RichText
                  key={`${step.id}-${brand.version}`}
                  label={step.title}
                  value={step.body}
                  onSave={(body) => setPlaybook({ process: pb.process.map((x, j) => (j === i ? { ...x, body } : x)) }, `Edited ${step.title}`)}
                />
              </li>
            ))}
          </ol>
        </Section>
      </div>

      {pb.platforms.map((p, i) => (
        <Section key={p.platform} title={`${platformMeta(p.platform).label}: ${p.job.toLowerCase()}`}>
          <div className="mb-2"><PlatformBadge platform={p.platform} full /></div>
          <RichText
            key={`${p.platform}-${brand.version}`}
            label={`${platformMeta(p.platform).label} rules`}
            value={p.rules}
            onSave={(rules) => setPlaybook({ platforms: pb.platforms.map((x, j) => (j === i ? { ...x, rules } : x)) }, `Edited ${platformMeta(p.platform).label} rules`)}
          />
        </Section>
      ))}

      <div className="lg:col-span-2">
        <Section title="Repurposing: one YouTube episode is the source">
          <div className="overflow-x-auto">
            <table className={tableClass.table}>
              <thead>
                <tr>
                  <th className={tableClass.th}>From one episode</th>
                  <th className={tableClass.th}>Count</th>
                  <th className={tableClass.th}>How</th>
                </tr>
              </thead>
              <tbody>
                {pb.repurposing.map((r) => (
                  <tr key={r.output}>
                    <td className={tableClass.td}>{r.output}</td>
                    <td className={`${tableClass.td} font-mono`}>{r.count}</td>
                    <td className={tableClass.td}>{r.how}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            Adapt, don’t copy: a new hook every time, re-cut for vertical (face in the upper third), and keep the experiment number on every version.
          </p>
        </Section>
      </div>
    </div>
  );
}
