import { releaseMarkers, toChartRows, type ChartRow } from '@/lib/chartData';
import { dateOf, dayFromIso } from '@/lib/dates';
import { fmtMoney, fmtPct } from '@/lib/format';
import type { Granularity } from '@/models';
import { dashboardService } from '@/services/dashboardService';
import { useExecutiveStore } from '@/stores/executiveStore';
import { splitKpis, toKpi, useChartTab, useDrill, useExecContext, useExecQuery } from './shared';

const PRIMARY = ['costPerQuestion', 'costPerUser', 'cristalShare'];

export function useCostVM() {
  const { assistant, window: w, releases, range } = useExecContext();
  const drill = useDrill();
  const tab = useChartTab('cost');
  const granularity = useExecutiveStore(s => s.by), set = useExecutiveStore(s => s.set);
  const { data, isPending, error, refetch } = useExecQuery('cost', { granularity }, dashboardService.getExecCost);
  const kpis = (data?.metrics ?? []).map(m => toKpi(m, assistant, w));
  const m = data?.month;
  const spent = m ? m.daily.reduce((a, b) => a + b, 0) : 0;
  const forecast = m ? spent + m.forecastDaily * (m.daysInMonth - m.throughDay) : 0;

  return {
    id: 'cost' as const,
    title: 'Cost',
    question: 'What does it cost to run, and will we stay within budget?',
    ...tab, range,
    onOpenOperations: () => drill.toOpsArea('consumption'),
    loading: isPending, error: error ? 'Couldn’t load this section.' : '', retry: refetch,
    granularity, setGranularity: (v: string) => set({ by: v as Granularity }),
    ...splitKpis(kpis, PRIMARY),
    month: m,
    monthRange: m ? `1 – ${m.daysInMonth} ` + dateOf(dayFromIso(m.month)!).toLocaleDateString('en-GB', { month: 'short' }) : '',
    monthLabel: m ? dateOf(dayFromIso(m.month)!).toLocaleDateString('en-GB', { month: 'short' }) : '',
    monthSub: m ? `Spent so far ${fmtMoney(spent)} · forecast ${fmtMoney(forecast)} · budget ${fmtMoney(m.budget)} (${fmtPct(spent / m.budget)} used) · always shows the current month` : '',
    byService: data?.byService ?? [],
    cpqRows: data ? toChartRows(data.costPerQuestion) : [],
    cpqReleases: data ? releaseMarkers(data.costPerQuestion, releases) : [],
    cpqTooltip: (r: ChartRow) => [r.costPerQuestion == null ? 'no questions' : fmtMoney(Number(r.costPerQuestion)) + ' per question'],
    note: 'Copilot cost needs Copilot Studio billing data. Cristal cost comes from Databricks billing: AI model usage, the hosted endpoint and data queries. The detailed breakdown is on the Operations page. Budget is a placeholder.',
  };
}
