import { TimeChart } from '@/components/charts/TimeChart';
import { BreakdownBars } from '@/components/common';
import { chartColors } from '@/theme/chartColors';
import { useReliabilityVM } from '@/viewmodels/executive/useReliabilityVM';
import { ExecSectionFrame } from './ExecSectionFrame';

export function ReliabilitySection() {
  const vm = useReliabilityVM();
  return (
    <ExecSectionFrame
      {...vm}
      granularity={{ value: vm.granularity, onChange: vm.setGranularity }}
      charts={[{
        title: 'Answered vs failed', sub: vm.barsSub, hasReleases: vm.releases.length > 0,
        keys: [{ label: 'Answered', kind: 'box', color: chartColors.soft }, { label: 'Failed', kind: 'box', color: chartColors.bad }],
        chart: <TimeChart rows={vm.rows} releases={vm.releases} tooltip={vm.barsTooltip} yFormat={v => String(Math.round(v))}
          series={[
            { key: 'answered', name: 'Answered', color: chartColors.soft, kind: 'bar', stackId: 'q' },
            { key: 'failed', name: 'Failed', color: chartColors.bad, kind: 'bar', stackId: 'q' },
          ]} />,
      }]}
      breakdowns={[
        { title: 'What went wrong', sub: 'Failed questions by cause', legend: vm.causesLegend,
          body: <BreakdownBars items={vm.causes} format={String} describe={vm.describeCause} onSelect={vm.openCause} tone="bad" emptyText="No failures in this period" /> },
      ]}
    />
  );
}
