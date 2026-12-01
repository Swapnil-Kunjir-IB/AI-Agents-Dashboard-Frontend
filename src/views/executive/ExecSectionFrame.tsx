import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { BlockTitle, FiguresTable, FigureStrip, Panel, PanelNote, SegmentedControl, type FigureVM } from '@/components/common';
import { ChartSwitch, type ChartTab } from '@/components/charts/ChartSwitch';
import type { Granularity } from '@/models';

export interface BreakdownBlock { title: string; sub?: string; legend?: string; body: ReactNode }

interface ExecSectionFrameProps {
  id: string;
  title: string;
  question: string;
  /** Day | Week for the charts; leave out when the chart has a fixed range. */
  granularity?: { value: Granularity; onChange: (v: string) => void };
  kpis: FigureVM[];
  moreKpis: FigureVM[];
  loading: boolean;
  error: string;
  retry: () => void;
  charts: ChartTab[];
  chartIndex: number;
  onChartIndex: (i: number) => void;
  /** Chart options shown next to the range (Users | Conversations | Questions…). */
  chartExtra?: ReactNode;
  range: string;
  breakdowns: BreakdownBlock[];
  onOpenOperations: () => void;
  note?: string;
}

const BY_OPTIONS = [{ value: 'day' as const, label: 'Day' }, { value: 'week' as const, label: 'Week' }];

/** The panel for one Executive area: headline figures, chart, more figures, breakdowns, link to Operations. */
export function ExecSectionFrame(p: ExecSectionFrameProps) {
  return (
    <Panel
      title={p.title} question={p.question} labelledBy={'tab-' + p.id}
      controls={p.granularity && <SegmentedControl label="Show by" value={p.granularity.value} options={BY_OPTIONS} onChange={p.granularity.onChange} />}
    >
      {p.error ? (
        <div className="flex items-center gap-3 rounded-md bg-bad-bg px-3 py-2.5 text-small text-bad">
          {p.error}<Button variant="outline" size="xs" onClick={p.retry}>Try again</Button>
        </div>
      ) : (
        <>
          <FigureStrip items={p.kpis} loading={p.loading} />
          {!p.loading && (
            <>
              <ChartSwitch tabs={p.charts} index={p.chartIndex} onIndex={p.onChartIndex} extra={p.chartExtra} range={p.range} />
              <div className="grid gap-8 [grid-template-columns:repeat(auto-fit,minmax(300px,1fr))]">
                {p.moreKpis.length > 0 && <div><BlockTitle title="More figures" /><FiguresTable items={p.moreKpis} /></div>}
                <div className="flex flex-col gap-5">
                  {p.breakdowns.map(b => (
                    <div key={b.title}>
                      <BlockTitle title={b.title} sub={b.sub} />
                      {b.body}
                      {b.legend && <div className="mt-2 text-caption text-muted-foreground">{b.legend}</div>}
                    </div>
                  ))}
                  <div><Button variant="link" className="text-small font-medium no-underline hover:underline" onClick={p.onOpenOperations}>See the detail in Operations →</Button></div>
                </div>
              </div>
              {p.note && <PanelNote>{p.note}</PanelNote>}
            </>
          )}
        </>
      )}
    </Panel>
  );
}
