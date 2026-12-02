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
  moreText: string;
  /** Strip under the figures (latest quality check). */
  strip?: string[] | null;
  note?: string;
  /** Link to the matching Issues list on Operations. */
  opsLink?: { label: string; open: () => void };
  children: ReactNode;
}

/** Everything an Executive section shares: header with Summary/Full detail, figures, charts, footer line. */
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
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-caption text-muted-foreground">
        <span>{p.moreText}</span>
        <div className="flex flex-wrap items-center gap-1">
          {p.opsLink && <Button variant="link" size="xs" onClick={p.opsLink.open}>{p.opsLink.label} →</Button>}
          <Button variant="link" size="xs" onClick={() => p.setMode(p.full ? 'summary' : 'full')}>{p.full ? 'Back to summary' : 'Show full detail'}</Button>
        </div>
      </div>
    </SectionCard>
  );
}
