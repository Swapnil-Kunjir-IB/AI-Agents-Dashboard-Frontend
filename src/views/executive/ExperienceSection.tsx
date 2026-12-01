import { TimeChart } from '@/components/charts/TimeChart';
import { BreakdownBars, SegmentedControl } from '@/components/common';
import { chartColors } from '@/theme/chartColors';
import { useExperienceVM } from '@/viewmodels/executive/useExperienceVM';
import { ExecSectionFrame } from './ExecSectionFrame';

export function ExperienceSection() {
  const vm = useExperienceVM();
  return (
    <ExecSectionFrame
      {...vm}
      granularity={{ value: vm.granularity, onChange: vm.setGranularity }}
      chartExtra={<SegmentedControl size="sm" label="Type of question" value={vm.questionType} onChange={vm.setQuestionType}
        options={[{ value: 'all', label: 'All' }, { value: 'C', label: 'Company data' }, { value: 'G', label: 'General' }]} />}
      charts={[{
        title: 'Wait time trend', sub: vm.trendSub, weekends: vm.granularity === 'day', hasReleases: vm.releases.length > 0,
        keys: [{ label: 'Average wait', kind: 'line', color: chartColors.main }, { label: '1-minute mark', kind: 'dashed', color: chartColors.target }],
        chart: <TimeChart rows={vm.rows} shadeWeekends={vm.granularity === 'day'} releases={vm.releases} tooltip={vm.waitTooltip}
          yFormat={v => Math.round(v) + 's'} target={{ value: vm.slowSeconds, label: '1 min' }}
          series={[{ key: 'avgWait', name: 'Average wait', color: chartColors.main, kind: 'area' }]} />,
      }]}
      breakdowns={[
        { title: 'How long people wait', sub: 'Number of answers by waiting time', legend: 'Most answers should sit in the first three rows · select a row to list those answers in Operations',
          body: <BreakdownBars items={vm.bands} format={String} onSelect={vm.openBand} /> },
      ]}
    />
  );
}
