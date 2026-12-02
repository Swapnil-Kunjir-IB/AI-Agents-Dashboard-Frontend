import { BarList } from '@/components/charts/BarList';
import { ChartCard } from '@/components/charts/ChartCard';
import { TimeChart } from '@/components/charts/TimeChart';
import { chartColors } from '@/theme/chartColors';
import { useQualityVM } from '@/viewmodels/executive/useQualityVM';
import { ExecSectionFrame } from './ExecSectionFrame';

export function QualitySection() {
  const vm = useQualityVM();
  const pc = (v: number) => Math.round(v) + '%';
  const target = { value: vm.target, label: `Target ${vm.target}%` };
  const targetKey = { label: `Target ${vm.target}%`, kind: 'dashed' as const, color: chartColors.target };
  return (
    <ExecSectionFrame {...vm} strip={vm.check}>
      {!vm.notConnected && <ChartCard title="Trust score trend" sub={vm.trendSub} releases={vm.releases}
        keys={[{ label: 'Trust score', kind: 'line', color: chartColors.cristal }, targetKey]}>
        <TimeChart rows={vm.rows} yDomain={[60, 100]} yFormat={pc} target={target} releases={vm.releases} tooltip={vm.trustTooltip}
          series={[{ key: 'trust', name: 'Trust score', color: chartColors.cristal, kind: 'line' }]} />
      </ChartCard>}
      {vm.full && !vm.notConnected && (
        <ChartCard title="Trust breakdown" sub={vm.breakdownSub} releases={vm.releases}
          keys={[{ label: 'Accuracy', kind: 'line', color: chartColors.series[0] }, { label: 'Groundedness', kind: 'line', color: chartColors.series[2] },
            { label: 'Completeness', kind: 'dashed', color: chartColors.series[3] }, targetKey]}>
          <TimeChart rows={vm.rows} yDomain={[60, 100]} yFormat={pc} target={target} releases={vm.releases} tooltip={vm.breakdownTooltip}
            series={[
              { key: 'accuracy', name: 'Accuracy', color: chartColors.series[0], kind: 'line' },
              { key: 'groundedness', name: 'Groundedness', color: chartColors.series[2], kind: 'line' },
              { key: 'completeness', name: 'Completeness', color: chartColors.series[3], kind: 'dashed' },
            ]} />
        </ChartCard>
      )}
      {vm.full && !vm.notConnected && (
        <ChartCard title="Most common issues" sub={vm.issuesSub}
          legend="Each answer counted once, under its biggest issue · select one to list those answers in Operations">
          <BarList items={vm.issues} format={v => String(v)} onSelect={vm.openIssue} color={chartColors.bad} />
        </ChartCard>
      )}
    </ExecSectionFrame>
  );
}
