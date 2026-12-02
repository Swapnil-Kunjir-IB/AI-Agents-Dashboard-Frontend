import { releaseMarkers, toChartRows, type ChartRow } from '@/lib/chartData';
import { fmtPct } from '@/lib/format';
import type { BreakdownItem } from '@/models';
import { dashboardService } from '@/services/dashboardService';
import { pickKpis, toKpi, useDrill, useExecContext, useExecQuery, useSectionMode } from './shared';

const PRIMARY = ['trustScore', 'accuracy', 'groundedness', 'completeness'];
const fmtUtc = (iso: string) => new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'UTC' }) + ' UTC';

export function useQualityVM() {
  const { assistant, window: w, releases } = useExecContext();
  const { full, setMode } = useSectionMode('quality');
  const { data, isPending, error, refetch } = useExecQuery('quality', undefined, q => dashboardService.getExecQuality(q));
  const drill = useDrill();
  const kpis = (data?.metrics ?? []).map(m => toKpi(m, assistant, w));
  const target = data ? Math.round(data.targets.trust * 100) : 85;
  const per = data?.trend.granularity === 'week' ? 'Weekly' : 'Daily';
  const pc = (v: unknown) => (v == null ? '—' : Math.round(Number(v)) + '%');
  const c = data?.latestCheck;
  // Every figure unavailable = the automatic checks aren't joined yet: say so prominently and skip the empty charts.
  const notConnected = !!data && data.metrics.every(m => m.value == null && !!m.unavailableReason);

  return {
    id: 'quality' as const,
    title: 'Answer quality & trust',
    question: `Can people trust the answers ${assistant} gives them?`,
    full, setMode, loading: isPending, error: error ? 'Couldn’t load this section.' : '', retry: refetch,
    kpis: pickKpis(kpis, PRIMARY, full),
    notConnected,
    notice: notConnected ? {
      title: 'Quality checks aren’t connected yet',
      text: `Trust score, accuracy, groundedness and completeness will appear here once the automatic checks on ${assistant}’s answers are joined to this dashboard. Thumbs-up / thumbs-down feedback from Teams and Copilot isn’t connected yet either.`,
    } : undefined,
    target,
    rows: data ? toChartRows(data.trend) : [],
    releases: data ? releaseMarkers(data.trend, releases) : [],
    trendSub: `${per} trust score against the ${target}% target · hover to see what makes it up`,
    breakdownSub: `${per} scores for each check that makes up the trust score`,
    trustTooltip: (r: ChartRow) => r.trust == null ? ['No checked answers'] : [`Trust score: ${pc(r.trust)}`, `Accuracy: ${pc(r.accuracy)}`, `Groundedness: ${pc(r.groundedness)}`, `Completeness: ${pc(r.completeness)}`],
    breakdownTooltip: (r: ChartRow) => r.accuracy == null ? ['No checked answers'] : [`Accuracy: ${pc(r.accuracy)}`, `Groundedness: ${pc(r.groundedness)}`, `Completeness: ${pc(r.completeness)}`],
    issues: data?.issues ?? [],
    issuesSub: `Answers scoring under ${fmtPct(data?.targets.issueThreshold ?? 0.7)} on a check, or given a thumbs-down`,
    openIssue: (item: BreakdownItem) => drill.toOperations('qualityIssue', 'Most common issues', item),
    opsLink: notConnected ? undefined : { label: 'See low-scoring answers in Operations', open: () => drill.toIssues('lowScore') },
    check: full && c ? [
      `Last run: ${fmtUtc(c.lastRunAt)}`, `${c.passed} of ${c.total} test questions passed`,
      `${c.gotWorse} question${c.gotWorse === 1 ? '' : 's'} got worse since last run`, `Next run: ${fmtUtc(c.nextRunAt)}`,
    ] : null,
    note: full ? 'Checks run automatically on answers that use company data. The weights in the trust score should be agreed with the business, and new checks (for example security) can be added to it later.' : '',
  };
}
