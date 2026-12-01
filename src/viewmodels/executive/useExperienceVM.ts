import { releaseMarkers, toChartRows, type ChartRow } from '@/lib/chartData';
import { fmtWait } from '@/lib/format';
import type { BreakdownItem, ExperienceQuestionType, Granularity } from '@/models';
import { dashboardService } from '@/services/dashboardService';
import { useExecutiveStore } from '@/stores/executiveStore';
import { splitKpis, toKpi, useChartTab, useDrill, useExecContext, useExecQuery } from './shared';

const PRIMARY = ['avgWait', 'slowShare', 'positiveFeedback'];
const TYPE_TEXT: Record<ExperienceQuestionType, string> = { all: 'all questions', C: 'questions using company data', G: 'general questions' };

export function useExperienceVM() {
  const { assistant, window: w, releases, range } = useExecContext();
  const tab = useChartTab('experience');
  const granularity = useExecutiveStore(s => s.by), questionType = useExecutiveStore(s => s.experienceType), set = useExecutiveStore(s => s.set);
  const { data, isPending, error, refetch } = useExecQuery('experience', { granularity, questionType }, dashboardService.getExecExperience);
  const drill = useDrill();
  const kpis = (data?.metrics ?? []).map(m => toKpi(m, assistant, w));

  return {
    id: 'experience' as const,
    title: 'User experience',
    question: 'How long do people wait for an answer, and do they like what they get?',
    ...tab, range,
    onOpenOperations: () => drill.toOpsArea('performance'),
    loading: isPending, error: error ? 'Couldn’t load this section.' : '', retry: refetch,
    questionType, setQuestionType: (v: string) => set({ experienceType: v as ExperienceQuestionType }),
    granularity, setGranularity: (v: string) => set({ by: v as Granularity }),
    ...splitKpis(kpis, PRIMARY),
    slowSeconds: data?.slowSeconds ?? 60,
    rows: data ? toChartRows(data.waitTrend) : [],
    releases: data ? releaseMarkers(data.waitTrend, releases) : [],
    trendSub: `Average wait ${granularity === 'week' ? 'per week' : 'per day'} · ${TYPE_TEXT[questionType]}`,
    waitTooltip: (r: ChartRow) => [r.avgWait != null ? fmtWait(Number(r.avgWait)) + ' average' : r.n ? `only ${r.n} question${r.n > 1 ? 's' : ''}, too few to average` : 'no questions'],
    bands: data?.waitBands ?? [],
    openBand: (item: BreakdownItem) => drill.toOperations('waitBand', 'How long people wait', item),
  };
}
