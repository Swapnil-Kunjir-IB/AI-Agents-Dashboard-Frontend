import { TimeChart } from '@/components/charts/TimeChart';
import { BreakdownBars, SegmentedControl } from '@/components/common';
import { chartColors } from '@/theme/chartColors';
import { useAdoptionVM } from '@/viewmodels/executive/useAdoptionVM';
import { ExecSectionFrame } from './ExecSectionFrame';

const int = (v: number) => String(Math.round(v));

export function AdoptionSection() {
  const vm = useAdoptionVM();
  const u = vm.useOverTime;
  return (
    <ExecSectionFrame
      {...vm}
      granularity={{ value: vm.granularity, onChange: vm.setGranularity }}
      chartExtra={<SegmentedControl size="sm" label="Chart shows" value={vm.count} onChange={vm.setCount}
        options={[{ value: 'users', label: 'Users' }, { value: 'conversations', label: 'Conversations' }, { value: 'questions', label: 'Questions' }]} />}
      charts={u ? [{
        title: u.title, sub: u.sub, weekends: vm.granularity === 'day', hasReleases: u.releases.length > 0,
        keys: [{ label: u.seriesName, kind: 'line', color: chartColors.main }],
        chart: <TimeChart rows={u.rows} shadeWeekends={vm.granularity === 'day'} releases={u.releases} yFormat={int}
          series={[{ key: 'count', name: u.seriesName, color: chartColors.main, kind: 'area' }]}
          tooltip={r => [`${r.count} ${u.seriesName.toLowerCase()}`]} />,
      }] : []}
      breakdowns={[
        { title: 'Which tools Copilot used', sub: 'Questions by the tool Copilot called', legend: 'Each question counted once, under the main tool · select a tool to see those conversations',
          body: <BreakdownBars items={vm.tools} format={int} onSelect={vm.openTool} /> },
        { title: 'Most-asked-about data', sub: 'Company-data questions by business area', legend: 'Shows where demand is, and where to invest in data next',
          body: <BreakdownBars items={vm.dataAreas} format={int} onSelect={vm.openArea} /> },
      ]}
    />
  );
}
