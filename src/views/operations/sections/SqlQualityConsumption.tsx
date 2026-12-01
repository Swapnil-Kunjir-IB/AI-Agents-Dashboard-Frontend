import { TimeChart } from '@/components/charts/TimeChart';
import { BreakdownBars } from '@/components/common';
import { fmtMoney } from '@/lib/format';
import { chartColors } from '@/theme/chartColors';
import { useConsumptionVM, useQualityChecksVM, useSqlHealthVM } from '@/viewmodels/operations/useOpsSectionsVM';
import { OpsSectionFrame } from '../OpsSectionFrame';

const int = (v: number) => String(Math.round(v));

export function SqlHealthSection() {
  const vm = useSqlHealthVM();
  return (
    <OpsSectionFrame id="sql-health" title="SQL health" question="Is Cristal writing queries that run first time, quickly, and return data?" {...vm}
      breakdowns={[{ title: 'Why queries fail', sub: 'Failed queries by error type',
        body: <BreakdownBars items={vm.whyQueriesFail} format={int} tone="bad" emptyText="No failed queries in this period" /> }]}
    />
  );
}

export function QualityChecksSection() {
  const vm = useQualityChecksVM();
  return (
    <OpsSectionFrame id="quality-checks" title="Quality checks and review" question="How did the latest quality checks go, and which answers need a person to review them?" {...vm}
      charts={[{
        title: 'Nightly test results', sub: 'Test questions passed per run',
        keys: [{ label: 'Passed', kind: 'box', color: chartColors.soft }, { label: 'Failed or needs review', kind: 'box', color: chartColors.bad }],
        chart: <TimeChart rows={vm.runRows} tooltip={vm.runTooltip} yFormat={int}
          series={[{ key: 'passed', name: 'Passed', color: chartColors.soft, kind: 'bar', stackId: 'r' }, { key: 'failedOrReview', name: 'Failed or needs review', color: chartColors.bad, kind: 'bar', stackId: 'r' }]} />,
      }]}
      breakdowns={[{ title: 'Review progress', sub: 'Answers flagged for a person to check', body: <BreakdownBars items={vm.reviewProgress} format={int} /> }]}
    />
  );
}

export function ConsumptionSection() {
  const vm = useConsumptionVM();
  return (
    <OpsSectionFrame id="consumption" title="Consumption and cost" question="What does each answer consume, and which parts drive the cost?"
      {...vm} granularity={{ value: vm.granularity, onChange: vm.setGranularity }}
      charts={[{
        title: 'Copilot vs Cristal cost', sub: `Estimated cost ${vm.per} · hover for the split`, hasReleases: vm.costReleases.length > 0,
        keys: [{ label: 'Copilot', kind: 'box', color: chartColors.copilot }, { label: 'Cristal', kind: 'box', color: chartColors.series[1] }],
        chart: <TimeChart rows={vm.costRows} releases={vm.costReleases} tooltip={vm.costTooltip} allowDecimals yFormat={v => (v === 0 ? '$0' : '$' + v.toFixed(2))}
          series={[{ key: 'copilot', name: 'Copilot', color: chartColors.copilot, kind: 'bar', stackId: 'c' }, { key: 'cristal', name: 'Cristal', color: chartColors.series[1], kind: 'bar', stackId: 'c' }]} />,
      }]}
      breakdowns={[{ title: 'Wasted spend', sub: 'Money spent with nothing delivered, or spent twice', legend: vm.wastedNote,
        body: <BreakdownBars items={vm.wasted} format={fmtMoney} tone="bad" /> }]}
    />
  );
}
