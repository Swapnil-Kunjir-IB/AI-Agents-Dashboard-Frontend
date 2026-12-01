import { BarList } from '@/components/charts/BarList';
import { ChartCard } from '@/components/charts/ChartCard';
import { TimeChart } from '@/components/charts/TimeChart';
import { FilterSelect } from '@/components/common';
import { chartColors } from '@/theme/chartColors';
import { useReliabilityVM } from '@/viewmodels/executive/useReliabilityVM';
import { ExecSectionFrame } from './ExecSectionFrame';
import { GRANULARITY_OPTIONS } from './options';

export function ReliabilitySection() {
  const vm = useReliabilityVM();
  return (
    <ExecSectionFrame
      {...vm}
      controls={<FilterSelect className="w-32" label="Show by" value={vm.granularity} options={GRANULARITY_OPTIONS} onChange={vm.setGranularity} />}
    >
      <ChartCard title="Answered vs failed" sub={vm.barsSub} releases={vm.releases}
        keys={[{ label: 'Answered', kind: 'box', color: chartColors.series[4] }, { label: 'Failed', kind: 'box', color: chartColors.bad }]}>
        <TimeChart rows={vm.rows} releases={vm.releases} tooltip={vm.barsTooltip} yFormat={v => String(Math.round(v))}
          series={[
            { key: 'answered', name: 'Answered', color: chartColors.series[4], kind: 'bar', stackId: 'q' },
            { key: 'failed', name: 'Failed', color: chartColors.bad, kind: 'bar', stackId: 'q' },
          ]} />
      </ChartCard>
      {vm.full && (
        <ChartCard title="What went wrong" sub="Failed questions by cause" legend={vm.causesLegend}>
          <BarList items={vm.causes} format={v => String(v)} describe={vm.describeCause} onSelect={vm.openCause} color={chartColors.bad} emptyText="No failures in this period" />
        </ChartCard>
      )}
    </ExecSectionFrame>
  );
}
