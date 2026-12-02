import { BarList } from '@/components/charts/BarList';
import { ChartCard } from '@/components/charts/ChartCard';
import { TimeChart } from '@/components/charts/TimeChart';
import { FilterSelect } from '@/components/common';
import { chartColors } from '@/theme/chartColors';
import { useAdoptionVM } from '@/viewmodels/executive/useAdoptionVM';
import { ExecSectionFrame } from './ExecSectionFrame';
import { GRANULARITY_OPTIONS } from './options';

export function AdoptionSection() {
  const vm = useAdoptionVM();
  const int = (v: number) => String(Math.round(v));
  return (
    <ExecSectionFrame
      {...vm}
      controls={<>
        <FilterSelect className="w-32" label="Show by" value={vm.granularity} options={GRANULARITY_OPTIONS} onChange={vm.setGranularity} />
        {vm.full && (
          <FilterSelect className="w-44" label="Chart shows" value={vm.count} onChange={vm.setCount}
            options={[{ value: 'users', label: 'Active users (DAU / WAU)' }, { value: 'conversations', label: 'Conversations' }, { value: 'questions', label: 'Questions' }]} />
        )}
      </>}
    >
      {vm.useOverTime && (
        <ChartCard title={vm.useOverTime.title} sub={vm.useOverTime.sub} releases={vm.useOverTime.releases}
          keys={[{ label: vm.useOverTime.seriesName, kind: 'line', color: chartColors.cristal }]}>
          <TimeChart rows={vm.useOverTime.rows} shadeWeekends={vm.granularity === 'day'} releases={vm.useOverTime.releases} yFormat={int}
            series={[{ key: 'count', name: vm.useOverTime.seriesName, color: chartColors.cristal, kind: 'line' }]}
            tooltip={r => [`${r.count} ${vm.useOverTime!.seriesName.toLowerCase()}`]} />
        </ChartCard>
      )}
      {vm.full && (
        <ChartCard title="Which tools Copilot used" sub="Questions by the tool Copilot called to answer them"
          legend="Each question counted once, under the main tool called · select a tool to see those conversations">
          <BarList items={vm.tools} format={int} onSelect={vm.openTool} />
        </ChartCard>
      )}
      {vm.full && (
        <ChartCard title="Most-asked-about data" sub="Company-data questions by business area" legend="Shows where demand is, and where to invest in data next">
          <BarList items={vm.dataAreas} format={int} onSelect={vm.openArea} />
        </ChartCard>
      )}
    </ExecSectionFrame>
  );
}
