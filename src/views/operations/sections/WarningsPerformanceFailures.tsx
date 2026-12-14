import { BarList } from '@/components/charts/BarList';
import { ChartCard } from '@/components/charts/ChartCard';
import { TimeChart } from '@/components/charts/TimeChart';
import { fmtSec } from '@/lib/format';
import { chartColors } from '@/theme/chartColors';
import { TIME_SEGMENTS, useEarlyWarningsVM, useFailuresVM, usePerformanceVM } from '@/viewmodels/operations/useOpsSectionsVM';
import { OpsSectionFrame } from '../OpsSectionFrame';

const int = (v: number) => String(Math.round(v));

export function EarlyWarningsSection() {
  const vm = useEarlyWarningsVM();
  return (
    <OpsSectionFrame id="early-warnings" title="Early warnings" question="Signs of trouble building up before users feel it: growing prompts and load near the limits."
      {...vm} granularity={{ value: vm.granularity, onChange: vm.setGranularity }}>
      <ChartCard title="Prompt size" sub="Average input tokens · per answer and per model call" releases={vm.promptReleases}
        keys={[{ label: 'Per answer (all calls)', kind: 'line', color: chartColors.series[0] }, { label: 'Per model call', kind: 'dashed', color: chartColors.series[2] }]}>
        <TimeChart rows={vm.promptRows} releases={vm.promptReleases} tooltip={vm.promptTooltip} yFormat={v => Math.round(v).toLocaleString('en-GB')}
          series={[{ key: 'perAnswer', name: 'Per answer', color: chartColors.series[0], kind: 'line' }, { key: 'perCall', name: 'Per model call', color: chartColors.series[2], kind: 'dashed' }]} />
      </ChartCard>
      <ChartCard title="Peak load" sub="Most questions in any one hour"
        keys={[{ label: 'Busiest hour', kind: 'box', color: chartColors.series[4] }, { label: 'Throttled', kind: 'box', color: chartColors.bad }]}>
        <TimeChart rows={vm.loadRows} tooltip={vm.loadTooltip} yFormat={int}
          series={[{ key: 'busiestHour', name: 'Busiest hour', color: chartColors.series[4], kind: 'bar' }, { key: 'throttled', name: 'Throttled', color: chartColors.bad, kind: 'bar' }]} />
      </ChartCard>
    </OpsSectionFrame>
  );
}

// Copilot dark navy, handoff light grey, Cristal teal, other agents copper: each differs in lightness as well as hue.
const SEG_COLORS = [chartColors.copilot, chartColors.grid, chartColors.cristal, chartColors.series[2]];

export function PerformanceSection() {
  const vm = usePerformanceVM();
  return (
    <OpsSectionFrame id="performance" title="Performance" question="Where does the waiting time go, and which steps are slowest?"
      {...vm} granularity={{ value: vm.granularity, onChange: vm.setGranularity }}>
      <ChartCard title="Where the time goes" sub="Average seconds per question · hover for the split" releases={vm.releasesOnSplit}
        keys={TIME_SEGMENTS.map((x, i) => ({ label: x.name, kind: 'box' as const, color: SEG_COLORS[i] }))}>
        <TimeChart rows={vm.splitRows} releases={vm.releasesOnSplit} tooltip={vm.splitTooltip} yFormat={v => Math.round(v) + 's'}
          series={TIME_SEGMENTS.map((x, i) => ({ key: x.key, name: x.name, color: SEG_COLORS[i], kind: 'bar' as const, stackId: 't' }))} />
      </ChartCard>
      <ChartCard title="Typical vs slowest waits" sub="Median and the slowest 5% of answers" releases={vm.waitReleases}
        keys={[{ label: 'Median', kind: 'line', color: chartColors.series[0] }, { label: '95th percentile', kind: 'dashed', color: chartColors.series[2] }]}>
        <TimeChart rows={vm.waitRows} releases={vm.waitReleases} tooltip={vm.waitTooltip} yFormat={v => Math.round(v) + 's'}
          series={[{ key: 'median', name: 'Median', color: chartColors.series[0], kind: 'line' }, { key: 'p95', name: '95th percentile', color: chartColors.series[2], kind: 'dashed' }]} />
      </ChartCard>
      <ChartCard title="Slowest steps" sub="Average time per step">
        <BarList items={vm.slowestSteps} format={fmtSec} />
      </ChartCard>
    </OpsSectionFrame>
  );
}

const CAUSE_COLORS = [chartColors.bad, chartColors.series[1], chartColors.series[2], chartColors.series[3], chartColors.grid, chartColors.releaseMarker];

export function FailuresSection() {
  const vm = useFailuresVM();
  return (
    <OpsSectionFrame id="failures" title="Failures and errors" question="What is failing, where in the flow, and with which error?"
      {...vm} granularity={{ value: vm.granularity, onChange: vm.setGranularity }}>
      <ChartCard title="Failures by cause" sub="Including access denied, shown separately" releases={vm.causeReleases}
        keys={vm.causeKeys.map((k, i) => ({ label: k, kind: 'box' as const, color: CAUSE_COLORS[i] }))}>
        <TimeChart rows={vm.causeRows} releases={vm.causeReleases} tooltip={vm.causeTooltip} yFormat={int}
          series={vm.causeKeys.map((k, i) => ({ key: k, name: k, color: CAUSE_COLORS[i], kind: 'bar' as const, stackId: 'c' }))} />
      </ChartCard>
      <ChartCard title="Where it broke" sub="Step that reported the error">
        <BarList items={vm.whereItBroke} format={int} color={chartColors.bad} emptyText="No failures in this period" />
      </ChartCard>
    </OpsSectionFrame>
  );
}
