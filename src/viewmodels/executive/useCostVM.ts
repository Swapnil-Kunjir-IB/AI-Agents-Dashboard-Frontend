import { releaseMarkers, toChartRows, type ChartRow } from '@/lib/chartData';
import { dateOf, dayFromIso } from '@/lib/dates';
import { fmtMoney, fmtPct } from '@/lib/format';
import type { Granularity } from '@/models';
import { dashboardService } from '@/services/dashboardService';
import { useExecutiveStore } from '@/stores/executiveStore';
import { moreText, pickKpis, toKpi, useDrill, useExecContext, useExecQuery, useSectionMode } from './shared';

const PRIMARY = ['costPerQuestion', 'costPerUser', 'cristalShare'];

export function useCostVM() {
  const { assistant, window: w, releases } = useExecContext();
  const { full, setMode } = useSectionMode('cost');
  const drill = useDrill();
  const granularity = useExecutiveStore(s => s.costBy), set = useExecutiveStore(s => s.set);
  const { data, isPending, error, refetch } = useExecQuery('cost', { granularity }, dashboardService.getExecCost);
  const kpis = (data?.metrics ?? []).map(m => toKpi(m, assistant, w));
  const m = data?.month;
  const spent = m ? m.daily.reduce((a, b) => a + b, 0) : 0;
  const forecast = m ? spent + m.forecastDaily * (m.daysInMonth - m.throughDay) : 0;

  return {
    id: 'cost' as const,
    title: 'Cost',
    question: 'What does it cost to run, and will we stay within budget?',
    full, setMode, loading: isPending, error: error ? 'Couldn’t load this section.' : '', retry: refetch,
    granularity, setGranularity: (v: string) => set({ costBy: v as Granularity }),
    kpis: pickKpis(kpis, PRIMARY, full),
    month: m,
    monthLabel: m ? dateOf(dayFromIso(m.month)!).toLocaleDateString('en-GB', { month: 'short' }) : '',
    monthSub: m ? `Spent so far ${fmtMoney(spent)} · forecast ${fmtMoney(forecast)} · budget ${fmtMoney(m.budget)} (${fmtPct(spent / m.budget)} used) · always shows the current month` : '',
    byService: data?.byService ?? [],
    cpqRows: data ? toChartRows(data.costPerQuestion) : [],
    cpqReleases: data ? releaseMarkers(data.costPerQuestion, releases) : [],
    cpqTooltip: (r: ChartRow) => [r.costPerQuestion == null ? 'no questions' : fmtMoney(Number(r.costPerQuestion)) + ' per question'],
    note: full ? 'Copilot cost needs Copilot Studio billing data. Cristal cost comes from Databricks billing: AI model usage, the hosted endpoint and data queries. The detailed breakdown belongs on the Operations page. Budget is a placeholder.' : '',
    moreText: moreText(full, kpis.length - PRIMARY.length, 2),
    opsLink: { label: 'See the most expensive questions in Operations', open: () => drill.toIssues('expensive') },
  };
}
