import { releaseMarkers, toChartRows, type ChartRow } from '@/lib/chartData';
import { ERR_DEF, type BreakdownItem, type FailureCause, type Granularity } from '@/models';
import { dashboardService } from '@/services/dashboardService';
import { useExecutiveStore } from '@/stores/executiveStore';
import { splitKpis, toKpi, useChartTab, useDrill, useExecContext, useExecQuery } from './shared';

const PRIMARY = ['answeredShare', 'failed', 'endedAfterProblem'];

export function useReliabilityVM() {
  const { assistant, window: w, releases, range } = useExecContext();
  const tab = useChartTab('reliability');
  const granularity = useExecutiveStore(s => s.by), set = useExecutiveStore(s => s.set);
  const { data, isPending, error, refetch } = useExecQuery('reliability', { granularity }, dashboardService.getExecReliability);
  const drill = useDrill();
  const kpis = (data?.metrics ?? []).map(m => toKpi(m, assistant, w));
  const causes = data?.causes ?? [];

  return {
    id: 'reliability' as const,
    title: 'Reliability',
    question: 'Does every question get a response, without technical failures?',
    ...tab, range,
    onOpenOperations: () => drill.toOpsArea('failures'),
    loading: isPending, error: error ? 'Couldn’t load this section.' : '', retry: refetch,
    granularity, setGranularity: (v: string) => set({ by: v as Granularity }),
    ...splitKpis(kpis, PRIMARY),
    rows: data ? toChartRows(data.answeredVsFailed) : [],
    releases: data ? releaseMarkers(data.answeredVsFailed, releases) : [],
    barsSub: `Questions ${granularity === 'week' ? 'per week' : 'per day'}`,
    barsTooltip: (r: ChartRow) => [`${r.answered} answered, ${r.failed} failed`],
    causes,
    describeCause: (it: BreakdownItem) => ERR_DEF[it.label as FailureCause],
    causesLegend: causes.length ? 'Hover a cause to see what it means · select one to list those questions in Operations' : 'No failures in this period',
    openCause: (item: BreakdownItem) => drill.toOperations('failureCause', 'What went wrong', item),
  };
}
