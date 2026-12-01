import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { BlockTitle, FiguresTable, FigureStrip, Panel, SegmentedControl, type FigureVM } from '@/components/common';
import { ChartSwitch, type ChartTab } from '@/components/charts/ChartSwitch';
import type { BreakdownBlock } from '../executive/ExecSectionFrame';

interface OpsSectionFrameProps {
  id: string;
  title: string;
  question: string;
  kpis: FigureVM[];
  loading: boolean;
  error: string;
  retry: () => void;
  /** Day | Week (shared by Operations charts). */
  granularity?: { value: string; onChange: (v: string) => void };
  /** Other options for the area, shown instead of Day | Week. */
  controls?: ReactNode;
  charts?: ChartTab[];
  chartIndex?: number;
  onChartIndex?: (i: number) => void;
  range?: string;
  breakdowns?: BreakdownBlock[];
  /** Full-width list under everything else. */
  table?: ReactNode;
}

const BY_OPTIONS = [{ value: 'day', label: 'Day' }, { value: 'week', label: 'Week' }];

/** The panel for one Operations area: four headline figures, chart, more figures and breakdowns, then any list. */
export function OpsSectionFrame(p: OpsSectionFrameProps) {
  const top = p.kpis.slice(0, 4), rest = p.kpis.slice(4), bds = p.breakdowns ?? [];
  return (
    <Panel
      title={p.title} question={p.question} labelledBy={'tab-' + p.id}
      controls={p.controls ?? (p.granularity && <SegmentedControl label="Show by" value={p.granularity.value} options={BY_OPTIONS} onChange={p.granularity.onChange} />)}
    >
      {p.error ? (
        <div className="flex items-center gap-3 rounded-md bg-bad-bg px-3 py-2.5 text-small text-bad">
          {p.error}<Button variant="outline" size="xs" onClick={p.retry}>Try again</Button>
        </div>
      ) : (
        <>
          {(p.loading || top.length > 0) && <FigureStrip items={top} loading={p.loading} />}
          {!p.loading && (
            <>
              {p.charts && p.charts.length > 0 && <ChartSwitch tabs={p.charts} index={p.chartIndex} onIndex={p.onChartIndex} range={p.range} />}
              {(rest.length > 0 || bds.length > 0) && (
                <div className="grid gap-8 [grid-template-columns:repeat(auto-fit,minmax(300px,1fr))]">
                  {rest.length > 0 && <div><BlockTitle title="More figures" /><FiguresTable items={rest} /></div>}
                  {bds.length > 0 && (
                    <div className="flex flex-col gap-5">
                      {bds.map(b => (
                        <div key={b.title}>
                          <BlockTitle title={b.title} sub={b.sub} />
                          {b.body}
                          {b.legend && <div className="mt-2 text-caption text-muted-foreground">{b.legend}</div>}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
              {p.table}
            </>
          )}
        </>
      )}
    </Panel>
  );
}
