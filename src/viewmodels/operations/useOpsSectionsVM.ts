/** View-models for the Operations sections after Issues. Each returns exactly what its view shows. */
import { useState } from 'react';
import { releaseMarkers, toChartRows, type ChartRow } from '@/lib/chartData';
import { dayFromIso, dayLabel } from '@/lib/dates';
import { fmtMoney, fmtPct, fmtSec, fmtWait } from '@/lib/format';
import { comparisonLine, formatValue } from '@/lib/metricFormat';
import { metricText, type Granularity, type HeatmapRows, type Metric, type OpsSectionName, type OpsSectionParams, type OpsSections, type ResolvedWindow } from '@/models';
import { dashboardService } from '@/services/dashboardService';
import { queryKeys } from '@/services/queryKeys';
import { useOperationsStore } from '@/stores/operationsStore';
import type { FigureVM } from '@/components/common';
import { useGlobalFilters } from '../useGlobalFilters';
import { useSectionQuery } from '../useSectionQuery';
import { rangeOf } from '../executive/shared';

/** On Operations the line under a figure describes it; without a description it shows the comparison. */
const opsKpi = (m: Metric, assistant: string, w: ResolvedWindow | null): FigureVM => {
  const t = metricText(m.key, assistant);
  const c = m.note ? { text: m.note, short: m.note, trend: 'neutral' as const } : comparisonLine(m, w);
  return { key: m.key, label: t.label, info: t.info, value: formatValue(m.value, m.unit, m.text), sub: c.short, title: c.text, trend: c.trend, badge: m.badge };
};

function useOpsSection<K extends OpsSectionName>(name: K, params: OpsSectionParams) {
  const { filters, window, options } = useGlobalFilters();
  const chartIndex = useOperationsStore(s => s.chartTab[name] ?? 0), setChartTab = useOperationsStore(s => s.setChartTab);
  const q = useSectionQuery<OpsSections[K]>((v, query) => queryKeys.ops(v, name, query, params), query => dashboardService.getOpsSection(name, query, params));
  return {
    data: q.data,
    loading: q.isPending,
    error: q.error ? 'Couldn’t load this section.' : '',
    retry: () => q.refetch(),
    kpis: ((q.data as { metrics?: Metric[] } | undefined)?.metrics ?? []).map(m => opsKpi(m, filters.assistant, window)),
    releases: options?.releases ?? [],
    range: rangeOf(window),
    chartIndex, onChartIndex: (i: number) => setChartTab(name, i),
  };
}

function useOpsBy() {
  const opsBy = useOperationsStore(s => s.opsBy), setOpsBy = useOperationsStore(s => s.setOpsBy);
  return { granularity: opsBy, setGranularity: (v: string) => setOpsBy(v as Granularity), per: opsBy === 'week' ? 'per week' : 'per day' };
}

const tokens = (v: unknown) => (v == null ? '—' : Math.round(Number(v)).toLocaleString('en-GB'));

export function useEarlyWarningsVM() {
  const by = useOpsBy();
  const s = useOpsSection('early-warnings', { granularity: by.granularity });
  const d = s.data;
  return {
    ...s, ...by,
    promptRows: d ? toChartRows(d.promptSize) : [], promptReleases: d ? releaseMarkers(d.promptSize, s.releases) : [],
    promptTooltip: (r: ChartRow) => (r.perAnswer == null ? ['No Cristal answers'] : [`Per answer: ${tokens(r.perAnswer)}`, `Per model call: ${tokens(r.perCall)}`]),
    loadRows: d ? toChartRows(d.peakLoad) : [],
    loadTooltip: (r: ChartRow) => [`${r.busiestHour} in the busiest hour` + (Number(r.throttled) ? `, ${r.throttled} throttled` : '')],
  };
}

export const TIME_SEGMENTS = [
  { key: 'copilot', name: 'Copilot planning and final reply' },
  { key: 'handoff', name: 'Handoff to Cristal and back' },
  { key: 'cristal', name: 'Cristal' },
  { key: 'other', name: 'Other agents (Work IQ, PowerPoint, Word)' },
] as const;

export function usePerformanceVM() {
  const by = useOpsBy();
  const s = useOpsSection('performance', { granularity: by.granularity });
  const d = s.data;
  return {
    ...s, ...by,
    splitRows: d ? toChartRows(d.timeSplit) : [], releasesOnSplit: d ? releaseMarkers(d.timeSplit, s.releases) : [],
    splitTooltip: (r: ChartRow) => (r.n ? TIME_SEGMENTS.map(x => `${x.name}: ${fmtSec(Number(r[x.key] ?? 0))}`) : ['No questions']),
    waitRows: d ? toChartRows(d.waits) : [], waitReleases: d ? releaseMarkers(d.waits, s.releases) : [],
    waitTooltip: (r: ChartRow) => (r.median == null ? ['Too few questions'] : [`Median ${fmtWait(Number(r.median))}`, `95th percentile ${fmtWait(Number(r.p95))}`]),
    slowestSteps: d?.slowestSteps ?? [],
  };
}

export function useFailuresVM() {
  const by = useOpsBy();
  const s = useOpsSection('failures', { granularity: by.granularity });
  const d = s.data;
  return {
    ...s, ...by,
    causeKeys: d?.causeKeys ?? [],
    causeRows: d ? toChartRows(d.byCause) : [], causeReleases: d ? releaseMarkers(d.byCause, s.releases) : [],
    causeTooltip: (r: ChartRow) => { const lines = (d?.causeKeys ?? []).filter(k => Number(r[k])).map(k => `${k}: ${r[k]}`); return lines.length ? lines : ['No failures']; },
    whereItBroke: d?.whereItBroke ?? [],
  };
}

export function useSqlHealthVM() {
  const s = useOpsSection('sql-health', {});
  return { ...s, whyQueriesFail: s.data?.whyQueriesFail ?? [] };
}

export function useQualityChecksVM() {
  const s = useOpsSection('quality-checks', {});
  const d = s.data;
  return {
    ...s,
    runRows: d ? toChartRows(d.nightlyRuns).map(r => ({ ...r, showTick: true })) : [],
    runTooltip: (r: ChartRow) => [`${r.passed} passed, ${r.failedOrReview} failed or need review`],
    reviewProgress: d?.reviewProgress ?? [],
  };
}

export function useConsumptionVM() {
  const by = useOpsBy();
  const s = useOpsSection('consumption', { granularity: by.granularity });
  const d = s.data;
  return {
    ...s, ...by,
    wasted: d?.wastedSpend ?? [], wastedNote: d?.wastedNote ?? '',
    costRows: d ? toChartRows(d.costSplit) : [], costReleases: d ? releaseMarkers(d.costSplit, s.releases) : [],
    costTooltip: (r: ChartRow) => [`Copilot: ${fmtMoney(Number(r.copilot ?? 0))}`, `Cristal: ${fmtMoney(Number(r.cristal ?? 0))}`],
  };
}

export function useUsageVM() {
  const rows = useOperationsStore(st => st.usageRows), setRows = useOperationsStore(st => st.setUsageRows);
  const { window } = useGlobalFilters();
  const s = useOpsSection('usage', { rows });
  const h = s.data?.heatmap;
  const range = window ? `${dayLabel(window.cur.from)} – ${dayLabel(window.cur.to)}` : '';
  return {
    ...s,
    rows, setRows: (v: string) => setRows(v as HeatmapRows),
    heatmap: h,
    heatSub: h ? (h.rows === 'date' ? 'Each date, ' : `Weekdays added up over ${h.weeks} week${h.weeks > 1 ? 's' : ''}, `) + range + ' · 24 hours' : '',
    dataAreas: s.data?.dataAreas ?? [],
  };
}

export function useDataFreshnessVM() {
  const search = useOperationsStore(st => st.freshnessSearch), setSearch = useOperationsStore(st => st.setFreshnessSearch);
  const s = useOpsSection('data-freshness', {});
  const all = s.data?.tables ?? [];
  // 50 tables: small enough to search in the browser.
  const matching = search ? all.filter(t => t.name.toLowerCase().includes(search.toLowerCase())) : all;
  const [showAll, setShowAll] = useState(false);
  const rows = showAll || search ? matching : matching.slice(0, 10);
  return {
    ...s, rows, total: all.length,
    paging: { shown: rows.length, total: matching.length, hasMore: rows.length < matching.length, loadingMore: false, loadMore: () => setShowAll(true), moreLabel: 'Show all ' + matching.length },
    search: { value: search, placeholder: 'Search tables…', onChange: setSearch },
    emptyText: search ? `No tables match “${search}”.` : 'No tables.',
  };
}

export function useTelemetryVM() {
  const by = useOpsBy();
  const s = useOpsSection('telemetry', { granularity: by.granularity });
  const d = s.data;
  return {
    ...s, ...by,
    linkRows: d ? toChartRows(d.linking) : [], linkTarget: d?.linkingTarget ?? 98,
    linkTooltip: (r: ChartRow) => [r.linked == null ? 'No Cristal calls' : Math.round(Number(r.linked)) + '% linked'],
    storageRows: d ? toChartRows(d.storage) : [],
    storageDomain: d && d.storage.points.length
      ? [Math.floor(Number(d.storage.points[0].values.gb) * 10) / 10, Math.ceil(Number(d.storage.points[d.storage.points.length - 1].values.gb) * 10) / 10 + 0.1] as [number, number]
      : [0, 'auto'] as [number, 'auto'],
  };
}

export function useReleasesVM() {
  const s = useOpsSection('releases', {});
  return {
    ...s,
    rows: (s.data?.rows ?? []).map(r => ({
      ...r,
      live: `${dayLabel(dayFromIso(r.liveFrom)!)} – ${dayLabel(dayFromIso(r.liveTo)!)}`,
      answered: r.answeredShare == null ? '—' : fmtPct(r.answeredShare),
      wait: r.avgWait == null ? '—' : fmtWait(r.avgWait),
      trust: r.trustScore == null ? '—' : fmtPct(r.trustScore),
      cpq: r.costPerQuestion == null ? '—' : fmtMoney(r.costPerQuestion),
    })),
  };
}
