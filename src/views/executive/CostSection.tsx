import { MonthSpendChart } from '@/components/charts/MonthSpendChart';
import { TimeChart } from '@/components/charts/TimeChart';
import { BreakdownBars } from '@/components/common';
import { fmtMoney } from '@/lib/format';
import { chartColors } from '@/theme/chartColors';
import { useCostVM } from '@/viewmodels/executive/useCostVM';
import { ExecSectionFrame } from './ExecSectionFrame';

export function CostSection() {
  const vm = useCostVM();
  const monthTab = vm.chartIndex === 0;
  return (
    <ExecSectionFrame
      {...vm}
      granularity={monthTab ? undefined : { value: vm.granularity, onChange: vm.setGranularity }}
      charts={[
        ...(vm.month ? [{
          title: 'This month’s spend', sub: vm.monthSub, range: vm.monthRange,
          keys: [{ label: 'Spent so far', kind: 'box' as const, color: chartColors.main }, { label: 'Forecast', kind: 'dashed' as const, color: chartColors.main },
            { label: 'Monthly budget', kind: 'dashed' as const, color: chartColors.budget }],
          chart: <MonthSpendChart month={vm.month} monthLabel={vm.monthLabel} />,
        }] : []),
        { title: 'Cost per question', sub: 'Getting cheaper or dearer as use grows?', hasReleases: vm.cpqReleases.length > 0,
          keys: [{ label: 'Cost per question', kind: 'line', color: chartColors.main }],
          chart: <TimeChart rows={vm.cpqRows} releases={vm.cpqReleases} tooltip={vm.cpqTooltip} allowDecimals yFormat={v => '$' + v.toFixed(2)}
            series={[{ key: 'costPerQuestion', name: 'Cost per question', color: chartColors.main, kind: 'area' }]} /> },
      ]}
      breakdowns={[
        { title: 'Cost by service', sub: 'Selected period · hover Cristal for its breakdown', legend: 'Work IQ, PowerPoint and Word agents are included in the Copilot cost',
          body: <BreakdownBars items={vm.byService} format={fmtMoney} describe={it => it.detail} /> },
      ]}
    />
  );
}
