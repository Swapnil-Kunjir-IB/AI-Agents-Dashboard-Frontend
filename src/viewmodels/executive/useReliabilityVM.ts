import { releaseMarkers, toChartRows, type ChartRow } from '@/lib/chartData';
import { ERR_DEF, type BreakdownItem, type FailureCause, type Granularity } from '@/models';
import { dashboardService } from '@/services/dashboardService';
import { useExecutiveStore } from '@/stores/executiveStore';
import { moreText, pickKpis, toKpi, useDrill, useExecContext, useExecQuery, useSectionMode } from './shared';

const PRIMARY = ['answeredShare', 'failed', 'endedAfterProblem'];

export function useReliabilityVM() {
  const { assistant, window: w, releases } = useExecContext();
  const { full, setMode } = useSectionMode('reliability');
  const granularity = useExecutiveStore(s => s.reliabilityBy), set = useExecutiveStore(s => s.set);
  const { data, isPending, error, refetch } = useExecQuery('reliability', { granularity }, dashboardService.getExecReliability);
  const drill = useDrill();
  const kpis = (data?.metrics ?? []).map(m => toKpi(m, assistant, w));
  const causes = data?.causes ?? [];

  return {
    id: 'reliability' as const,
    title: 'Answered without errors',
    question: 'Does every question get a response, without technical failures?',
    full, setMode, loading: isPending, error: error ? 'Couldn’t load this section.' : '', retry: refetch,
    granularity, setGranularity: (v: string) => set({ reliabilityBy: v as Granularity }),
    kpis: pickKpis(kpis, PRIMARY, full),
    rows: data ? toChartRows(data.answeredVsFailed) : [],
    releases: data ? releaseMarkers(data.answeredVsFailed, releases) : [],
    barsSub: `Questions ${granularity === 'week' ? 'per week' : 'per day'}`,
    barsTooltip: (r: ChartRow) => [`${r.answered} answered, ${r.failed} failed`],
    causes,
    describeCause: (it: BreakdownItem) => ERR_DEF[it.label as FailureCause],
    causesLegend: causes.length ? 'Hover a cause to see what it means · select one to list those questions in Operations' : 'No failures in this period',
    openCause: (item: BreakdownItem) => drill.toOperations('failureCause', 'What went wrong', item),
    opsLink: { label: 'See failed questions in Operations', open: () => drill.toIssues('failed') },
    moreText: moreText(full, kpis.length - PRIMARY.length, 1),
  };
}
