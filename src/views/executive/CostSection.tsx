import { BarList } from '@/components/charts/BarList';
import { ChartCard } from '@/components/charts/ChartCard';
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
      controls={<FilterSelect className="w-32" label="Show by" value={vm.granularity} options={GRANULARITY_OPTIONS} onChange={vm.setGranularity} />}
    >
      <ChartCard title="Cost incurred" sub="Copilot and Cristal together, in the selected period" releases={vm.costReleases}
        keys={[{ label: 'Cost incurred', kind: 'box', color: chartColors.cristal }]}>
        <TimeChart rows={vm.costRows} releases={vm.costReleases} tooltip={vm.costTooltip} allowDecimals yFormat={v => '$' + v.toFixed(2)}
          series={[{ key: 'cost', name: 'Cost incurred', color: chartColors.cristal, kind: 'bar' }]} />
      </ChartCard>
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
