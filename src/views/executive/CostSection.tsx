import { BarList } from '@/components/charts/BarList';
import { ChartCard } from '@/components/charts/ChartCard';
import { MonthSpendChart } from '@/components/charts/MonthSpendChart';
import { TimeChart } from '@/components/charts/TimeChart';
import { FilterSelect } from '@/components/common';
import { fmtMoney } from '@/lib/format';
import { chartColors } from '@/theme/chartColors';
import { useCostVM } from '@/viewmodels/executive/useCostVM';
import { ExecSectionFrame } from './ExecSectionFrame';
import { GRANULARITY_OPTIONS } from './options';

export function CostSection() {
  const vm = useCostVM();
  return (
    <ExecSectionFrame
      {...vm}
      controls={vm.full ? <FilterSelect className="w-32" label="Show by" value={vm.granularity} options={GRANULARITY_OPTIONS} onChange={vm.setGranularity} /> : null}
    >
      {vm.month && (
        <ChartCard title="This month’s spend" sub={vm.monthSub}
          keys={[{ label: 'Spent so far', kind: 'box', color: chartColors.cristal }, { label: 'Forecast', kind: 'dashed', color: chartColors.cristal },
            { label: 'Monthly budget', kind: 'dashed', color: chartColors.budget }]}>
          <MonthSpendChart month={vm.month} monthLabel={vm.monthLabel} />
        </ChartCard>
      )}
      {vm.full && (
        <ChartCard title="Cost by service" sub="Selected period · hover Cristal for its breakdown" legend="Work IQ, PowerPoint and Word agents are included in the Copilot cost">
          <BarList items={vm.byService} format={fmtMoney} describe={it => it.detail} />
        </ChartCard>
      )}
      {vm.full && (
        <ChartCard title="Cost per question" sub="Getting cheaper or dearer as use grows?" releases={vm.cpqReleases}
          keys={[{ label: 'Cost per question', kind: 'line', color: chartColors.cristal }]}>
          <TimeChart rows={vm.cpqRows} releases={vm.cpqReleases} tooltip={vm.cpqTooltip} allowDecimals yFormat={v => '$' + v.toFixed(2)}
            series={[{ key: 'costPerQuestion', name: 'Cost per question', color: chartColors.cristal, kind: 'line' }]} />
        </ChartCard>
      )}
    </ExecSectionFrame>
  );
}
