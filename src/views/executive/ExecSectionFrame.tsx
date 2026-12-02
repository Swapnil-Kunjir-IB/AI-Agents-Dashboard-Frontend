import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { KpiGrid, SectionCard, SegmentedControl, type KpiItem } from '@/components/common';

interface ExecSectionFrameProps {
  id: string;
  title: string;
  question: string;
  full: boolean;
  setMode: (m: 'summary' | 'full') => void;
  /** Section's own options (granularity, type of question…). */
  controls?: ReactNode;
  kpis: KpiItem[];
  loading: boolean;
  error: string;
  retry: () => void;
  /** Strip under the figures (latest quality check). */
  strip?: string[] | null;
  note?: string;
  /** Highlighted message above the figures, e.g. when the section's data source isn't connected yet. */
  notice?: { title: string; text: string };
  /** Link to the matching Issues list on Operations. */
  opsLink?: { label: string; open: () => void };
  children: ReactNode;
}

/** Everything an Executive section shares: header with Summary/Full detail, figures, charts, and its Operations link. */
export function ExecSectionFrame(p: ExecSectionFrameProps) {
  return (
    <SectionCard
      id={p.id} title={p.title} question={p.question}
      actions={
        <div className="flex flex-wrap items-end gap-2.5">
          {p.controls}
          <SegmentedControl value={p.full ? 'full' : 'summary'} onChange={p.setMode}
            options={[{ value: 'summary', label: 'Summary' }, { value: 'full', label: 'Full detail' }]} />
        </div>
      }
    >
      {p.error ? (
        <div className="flex items-center gap-3 rounded-md bg-bad-bg px-3 py-2.5 text-small text-bad">
          {p.error}<Button variant="outline" size="xs" onClick={p.retry}>Try again</Button>
        </div>
      ) : (
        <>
          {p.notice && (
            <div role="status" className="mb-3 flex items-start gap-2.5 rounded-md border border-warn/40 bg-warn-bg px-3.5 py-3">
              <span aria-hidden="true" className="mt-0.5 font-bold text-warn">!</span>
              <div>
                <div className="text-small font-semibold text-strong">{p.notice.title}</div>
                <p className="text-small text-body">{p.notice.text}</p>
              </div>
            </div>
          )}
          <KpiGrid items={p.kpis} loading={p.loading} />
          {p.strip && (
            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 rounded-md border border-dashed border-input px-3.5 py-3 text-small">
              <strong className="text-strong">Regular quality check</strong>
              {p.strip.map(s => <span key={s}>{s}</span>)}
            </div>
          )}
          <div className="mt-3 grid gap-3 [grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr))]">{!p.loading && p.children}</div>
          {p.note && <p className="mt-3 text-caption text-muted-foreground">{p.note}</p>}
        </>
      )}
      {p.opsLink && (
        <div className="mt-3 flex justify-end">
          <Button variant="link" size="xs" onClick={p.opsLink.open}>{p.opsLink.label} →</Button>
        </div>
      )}
    </SectionCard>
  );
}
