import { releaseMarkers, toChartRows, type ChartRow } from '@/lib/chartData';
import { fmtMoney } from '@/lib/format';
import type { Granularity } from '@/models';
import { dashboardService } from '@/services/dashboardService';
import { useExecutiveStore } from '@/stores/executiveStore';
import { pickKpis, toKpi, useDrill, useExecContext, useExecQuery, useSectionMode } from './shared';

const PRIMARY = ['periodSpend', 'costPerQuestion', 'costPerUser'];

export function useCostVM() {
  const { assistant, window: w, releases } = useExecContext();
  const { full, setMode } = useSectionMode('cost');
  const drill = useDrill();
  const granularity = useExecutiveStore(s => s.costBy), set = useExecutiveStore(s => s.set);
  const { data, isPending, error, refetch } = useExecQuery('cost', { granularity }, dashboardService.getExecCost);
  const kpis = (data?.metrics ?? []).map(m => toKpi(m, assistant, w));

  return {
    id: 'cost' as const,
    title: 'Cost incurred',
    question: 'What has it cost to run in the selected period?',
    full, setMode, loading: isPending, error: error ? 'Couldn’t load this section.' : '', retry: refetch,
    granularity, setGranularity: (v: string) => set({ costBy: v as Granularity }),
    kpis: pickKpis(kpis, PRIMARY, full),
    costRows: data ? toChartRows(data.costIncurred) : [],
    costReleases: data ? releaseMarkers(data.costIncurred, releases) : [],
    costTooltip: (r: ChartRow) => [fmtMoney(Number(r.cost ?? 0)) + ' incurred'],
    byService: data?.byService ?? [],
    cpqRows: data ? toChartRows(data.costPerQuestion) : [],
    cpqReleases: data ? releaseMarkers(data.costPerQuestion, releases) : [],
    cpqTooltip: (r: ChartRow) => [r.costPerQuestion == null ? 'no questions' : fmtMoney(Number(r.costPerQuestion)) + ' per question'],
    note: full ? 'Cost incurred covers Copilot (Copilot Studio) and Cristal (Databricks: AI model usage, the hosted endpoint and data queries) for the questions in the selected period. The detailed breakdown is on the Operations page.' : '',
    opsLink: { label: 'See the most expensive questions in Operations', open: () => drill.toIssues('expensive') },
  };
}
