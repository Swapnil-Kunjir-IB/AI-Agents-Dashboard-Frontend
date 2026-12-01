import { BarList } from '@/components/charts/BarList';
import { ChartCard } from '@/components/charts/ChartCard';
import { TimeChart } from '@/components/charts/TimeChart';
import { FilterSelect } from '@/components/common';
import { chartColors } from '@/theme/chartColors';
import { useExperienceVM } from '@/viewmodels/executive/useExperienceVM';
import { ExecSectionFrame } from './ExecSectionFrame';
import { GRANULARITY_OPTIONS } from './options';

export function ExperienceSection() {
  const vm = useExperienceVM();
  return (
    <ExecSectionFrame
      {...vm}
      controls={<>
        <FilterSelect className="w-48" label="Type of question" value={vm.questionType} onChange={vm.setQuestionType}
          options={[{ value: 'all', label: 'All questions' }, { value: 'C', label: 'Using company data' }, { value: 'G', label: 'General' }]} />
        {vm.full && <FilterSelect className="w-32" label="Show by" value={vm.granularity} options={GRANULARITY_OPTIONS} onChange={vm.setGranularity} />}
      </>}
    >
      <ChartCard title="Wait time trend" sub={vm.trendSub} releases={vm.releases}
        keys={[{ label: 'Average wait', kind: 'line', color: chartColors.cristal }, { label: '1-minute mark', kind: 'dashed', color: chartColors.target }]}>
        <TimeChart rows={vm.rows} shadeWeekends={vm.granularity === 'day'} releases={vm.releases} tooltip={vm.waitTooltip}
          yFormat={v => Math.round(v) + 's'} target={{ value: vm.slowSeconds, label: '1 min' }}
          series={[{ key: 'avgWait', name: 'Average wait', color: chartColors.cristal, kind: 'line' }]} />
      </ChartCard>
      {vm.full && (
        <ChartCard title="How long people wait" sub="Number of answers by waiting time"
          legend="Most answers should sit in the first three rows · select a row to list those answers in Operations">
          <BarList items={vm.bands} format={v => String(v)} onSelect={vm.openBand} />
        </ChartCard>
      )}
    </ExecSectionFrame>
  );
}
