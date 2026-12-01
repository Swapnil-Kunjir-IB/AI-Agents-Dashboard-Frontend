import { BarList } from '@/components/charts/BarList';
import { ChartCard } from '@/components/charts/ChartCard';
import { TimeChart } from '@/components/charts/TimeChart';
import { fmtMoney } from '@/lib/format';
import { chartColors } from '@/theme/chartColors';
import { useConsumptionVM, useQualityChecksVM, useSqlHealthVM } from '@/viewmodels/operations/useOpsSectionsVM';
import { OpsSectionFrame } from '../OpsSectionFrame';

const int = (v: number) => String(Math.round(v));

export function SqlHealthSection() {
  const vm = useSqlHealthVM();
  return (
    <OpsSectionFrame id="sql-health" title="SQL health" question="Is Cristal writing queries that run first time, quickly, and return data?" {...vm}>
      <ChartCard title="Why queries fail" sub="Failed queries by error type" legend={vm.whyQueriesFail.length ? undefined : 'No failed queries in this period'}>
        <BarList items={vm.whyQueriesFail} format={int} color={chartColors.bad} emptyText="No failed queries in this period" />
      </ChartCard>
    </OpsSectionFrame>
  );
}

export function QualityChecksSection() {
  const vm = useQualityChecksVM();
  return (
    <OpsSectionFrame id="quality-checks" title="Quality checks and review" question="How did the latest quality checks go, and which answers need a person to review them?" {...vm}>
      <ChartCard title="Nightly test results" sub="Test questions passed per run"
        keys={[{ label: 'Passed', kind: 'box', color: chartColors.series[4] }, { label: 'Failed or needs review', kind: 'box', color: chartColors.bad }]}>
        <TimeChart rows={vm.runRows} tooltip={vm.runTooltip} yFormat={int}
          series={[{ key: 'passed', name: 'Passed', color: chartColors.series[4], kind: 'bar', stackId: 'r' }, { key: 'failedOrReview', name: 'Failed or needs review', color: chartColors.bad, kind: 'bar', stackId: 'r' }]} />
      </ChartCard>
      <ChartCard title="Review progress" sub="Answers flagged for a person to check">
        <BarList items={vm.reviewProgress} format={int} />
      </ChartCard>
    </OpsSectionFrame>
  );
}

export function ConsumptionSection() {
  const vm = useConsumptionVM();
  return (
    <OpsSectionFrame id="consumption" title="Consumption and cost" question="What does each answer consume, and which parts drive the cost?"
      {...vm} granularity={{ value: vm.granularity, onChange: vm.setGranularity }}>
      <ChartCard title="Wasted spend" sub="Money spent with nothing delivered, or spent twice" legend={vm.wastedNote}>
        <BarList items={vm.wasted} format={fmtMoney} color={chartColors.bad} />
      </ChartCard>
      <ChartCard title="Copilot vs Cristal cost" sub={`Estimated cost ${vm.per} · hover for the split`} releases={vm.costReleases}
        keys={[{ label: 'Copilot', kind: 'box', color: chartColors.copilot }, { label: 'Cristal', kind: 'box', color: chartColors.series[2] }]}>
        <TimeChart rows={vm.costRows} releases={vm.costReleases} tooltip={vm.costTooltip} allowDecimals yFormat={v => (v === 0 ? '$0' : '$' + v.toFixed(2))}
          series={[{ key: 'copilot', name: 'Copilot', color: chartColors.copilot, kind: 'bar', stackId: 'c' }, { key: 'cristal', name: 'Cristal', color: chartColors.series[2], kind: 'bar', stackId: 'c' }]} />
      </ChartCard>
    </OpsSectionFrame>
  );
}
