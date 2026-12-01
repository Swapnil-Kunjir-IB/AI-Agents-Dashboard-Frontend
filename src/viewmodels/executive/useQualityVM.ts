import { releaseMarkers, toChartRows, type ChartRow } from '@/lib/chartData';
import { fmtPct } from '@/lib/format';
import type { BreakdownItem } from '@/models';
import { dashboardService } from '@/services/dashboardService';
import { splitKpis, toKpi, useChartTab, useDrill, useExecContext, useExecQuery } from './shared';

const PRIMARY = ['trustScore', 'accuracy', 'groundedness', 'completeness'];
const fmtUtc = (iso: string) => new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'UTC' }) + ' UTC';

export function useQualityVM() {
  const { assistant, window: w, releases, range } = useExecContext();
  const tab = useChartTab('quality');
  const { data, isPending, error, refetch } = useExecQuery('quality', undefined, q => dashboardService.getExecQuality(q));
  const drill = useDrill();
  const kpis = (data?.metrics ?? []).map(m => toKpi(m, assistant, w));
  const target = data ? Math.round(data.targets.trust * 100) : 85;
  const per = data?.trend.granularity === 'week' ? 'per week' : 'per day';
  const pc = (v: unknown) => (v == null ? '—' : Math.round(Number(v)) + '%');
  const c = data?.latestCheck;

  return {
    id: 'quality' as const,
    title: 'Answer quality',
    question: `Can people trust the answers ${assistant} gives them?`,
    ...tab, range,
    onOpenOperations: () => drill.toOpsArea('quality-checks'),
    loading: isPending, error: error ? 'Couldn’t load this section.' : '', retry: refetch,
    ...splitKpis(kpis, PRIMARY),
    target,
    rows: data ? toChartRows(data.trend) : [],
    releases: data ? releaseMarkers(data.trend, releases) : [],
    trendSub: `Trust score ${per} against the ${target}% target · hover to see what makes it up`,
    breakdownSub: `Scores ${per} for each check that makes up the trust score`,
    trustTooltip: (r: ChartRow) => r.trust == null ? ['No checked answers'] : [`Trust score: ${pc(r.trust)}`, `Accuracy: ${pc(r.accuracy)}`, `Groundedness: ${pc(r.groundedness)}`, `Completeness: ${pc(r.completeness)}`],
    breakdownTooltip: (r: ChartRow) => r.accuracy == null ? ['No checked answers'] : [`Accuracy: ${pc(r.accuracy)}`, `Groundedness: ${pc(r.groundedness)}`, `Completeness: ${pc(r.completeness)}`],
    issues: data?.issues ?? [],
    issuesSub: `Answers scoring under ${fmtPct(data?.targets.issueThreshold ?? 0.7)} on a check, or given a thumbs-down`,
    openIssue: (item: BreakdownItem) => drill.toOperations('qualityIssue', 'Most common issues', item),
    checkBlock: c ? {
      title: `Nightly quality check · ${fmtUtc(c.lastRunAt)}`,
      sub: `Next run ${fmtUtc(c.nextRunAt)}`,
      rows: [
        { label: 'Test questions passed', value: c.passed },
        { label: 'Failed', value: c.total - c.passed },
        { label: 'Got worse since last run', value: c.gotWorse },
      ] as BreakdownItem[],
    } : null,
    note: 'Checks run automatically on answers that use company data. The weights in the trust score should be agreed with the business, and new checks (for example security) can be added to it later.',
  };
}
