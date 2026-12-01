import { TimeChart } from '@/components/charts/TimeChart';
import { BreakdownBars } from '@/components/common';
import { chartColors } from '@/theme/chartColors';
import { useQualityVM } from '@/viewmodels/executive/useQualityVM';
import { ExecSectionFrame } from './ExecSectionFrame';

const pc = (v: number) => Math.round(v) + '%';

export function QualitySection() {
  const vm = useQualityVM();
  const target = { value: vm.target, label: `target ${vm.target}%` };
  const targetKey = { label: `Target ${vm.target}%`, kind: 'dashed' as const, color: chartColors.target };
  const hasReleases = vm.releases.length > 0;
  return (
    <ExecSectionFrame
      {...vm}
      charts={[
        { title: 'Trust score', sub: vm.trendSub, hasReleases, keys: [{ label: 'Trust score', kind: 'line', color: chartColors.main }, targetKey],
          chart: <TimeChart rows={vm.rows} yDomain={[60, 100]} yFormat={pc} target={target} releases={vm.releases} tooltip={vm.trustTooltip}
            series={[{ key: 'trust', name: 'Trust score', color: chartColors.main, kind: 'area' }]} /> },
        { title: 'Trust breakdown', sub: vm.breakdownSub, hasReleases,
          keys: [{ label: 'Accuracy', kind: 'line', color: chartColors.series[0] }, { label: 'Groundedness', kind: 'line', color: chartColors.series[1] },
            { label: 'Completeness', kind: 'dashed', color: chartColors.series[2] }, targetKey],
          chart: <TimeChart rows={vm.rows} yDomain={[60, 100]} yFormat={pc} target={target} releases={vm.releases} tooltip={vm.breakdownTooltip}
            series={[
              { key: 'accuracy', name: 'Accuracy', color: chartColors.series[0], kind: 'line' },
              { key: 'groundedness', name: 'Groundedness', color: chartColors.series[1], kind: 'line' },
              { key: 'completeness', name: 'Completeness', color: chartColors.series[2], kind: 'dashed' },
            ]} /> },
      ]}
      breakdowns={[
        { title: 'Most common issues', sub: vm.issuesSub, legend: 'Each answer counted once, under its biggest issue · select one to list those answers in Operations',
          body: <BreakdownBars items={vm.issues} format={String} onSelect={vm.openIssue} /> },
        ...(vm.checkBlock ? [{ title: vm.checkBlock.title, sub: vm.checkBlock.sub, body: <BreakdownBars items={vm.checkBlock.rows} format={String} /> }] : []),
      ]}
    />
  );
}
