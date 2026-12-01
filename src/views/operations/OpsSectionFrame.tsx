import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { FilterSelect, KpiGrid, SectionCard, type KpiItem } from '@/components/common';
import { GRANULARITY_OPTIONS } from '../executive/options';

interface OpsSectionFrameProps {
  id: string;
  title: string;
  question: string;
  kpis: KpiItem[];
  loading: boolean;
  error: string;
  retry: () => void;
  /** Day/Week switch (shared by Operations charts). */
  granularity?: { value: string; onChange: (v: string) => void };
  controls?: ReactNode;
  /** Charts sit in a responsive grid; `wide` puts each on its own row. */
  wide?: boolean;
  children?: ReactNode;
}

/** Everything an Operations section shares: header with options, figures, charts. */
export function OpsSectionFrame(p: OpsSectionFrameProps) {
  const controls = (p.granularity || p.controls) && (
    <div className="flex flex-wrap items-end gap-2.5">
      {p.controls}
      {p.granularity && <FilterSelect className="w-32" label="Show by" value={p.granularity.value} options={GRANULARITY_OPTIONS} onChange={p.granularity.onChange} />}
    </div>
  );
  return (
    <SectionCard id={p.id} title={p.title} question={p.question} actions={controls}>
      {p.error ? (
        <div className="flex items-center gap-3 rounded-md bg-bad-bg px-3 py-2.5 text-small text-bad">
          {p.error}<Button variant="outline" size="xs" onClick={p.retry}>Try again</Button>
        </div>
      ) : (
        <>
          {(p.loading || p.kpis.length > 0) && <KpiGrid items={p.kpis} loading={p.loading} skeletons={4} />}
          {!p.loading && p.children && (
            <div className={'mt-3 grid gap-3 ' + (p.wide ? '' : '[grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr))]')}>{p.children}</div>
          )}
        </>
      )}
    </SectionCard>
  );
}
