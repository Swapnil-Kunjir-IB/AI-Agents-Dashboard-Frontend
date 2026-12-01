import type { ColumnDef } from '@tanstack/react-table';
import { Badge } from '@/components/ui/badge';
import { Heatmap } from '@/components/charts/Heatmap';
import { TimeChart } from '@/components/charts/TimeChart';
import { BreakdownBars, DataTable, SegmentedControl } from '@/components/common';
import type { FreshnessTable } from '@/models';
import { chartColors } from '@/theme/chartColors';
import { useDataFreshnessVM, useReleasesVM, useTelemetryVM, useUsageVM } from '@/viewmodels/operations/useOpsSectionsVM';
import { OpsSectionFrame } from '../OpsSectionFrame';

const HOURS = Array.from({ length: 24 }, (_, h) => (h % 3 === 0 ? String(h).padStart(2, '0') : ''));

export function UsageSection() {
  const vm = useUsageVM();
  return (
    <OpsSectionFrame id="usage" title="Usage patterns" question="When and where do people use it, and which data do they touch?" {...vm}
      controls={<SegmentedControl label="Rows" value={vm.rows} onChange={vm.setRows}
        options={[{ value: 'weekday', label: 'Weekdays' }, { value: 'date', label: 'Each date' }]} />}
      charts={vm.heatmap ? [{
        title: 'Busy times', sub: vm.heatSub, legend: 'Follows the period or version chosen at the top · darker means more questions',
        chart: <div className="overflow-x-auto"><Heatmap rows={vm.heatmap.rowsData} max={vm.heatmap.max} columns={HOURS} compact={vm.heatmap.rows === 'date'}
          describe={(row, h, v) => `${row} ${String(h).padStart(2, '0')}:00 · ${v} questions`} /></div>,
      }] : []}
      breakdowns={[{ title: 'Most-used data', sub: 'Questions per business area · hover for the table name',
        body: <BreakdownBars items={vm.dataAreas} format={String} describe={it => it.detail} /> }]}
    />
  );
}

const freshnessCols: ColumnDef<FreshnessTable, unknown>[] = [
  { id: 'name', header: 'Table', meta: { className: 'font-mono text-caption' }, cell: c => c.row.original.name },
  { id: 'hrs', header: 'Last refreshed', cell: c => { const h = c.row.original.hoursSinceRefresh; return h < 48 ? `${h} hours ago` : `${Math.round(h / 24)} days ago`; } },
  { id: 'status', header: 'Status', cell: c => (c.row.original.stale ? <Badge variant="bad">Stale</Badge> : <Badge variant="good">Fresh</Badge>) },
  { id: 'q', header: 'Questions using it', cell: c => c.row.original.questions },
];

export function DataFreshnessSection() {
  const vm = useDataFreshnessVM();
  return (
    <OpsSectionFrame id="data-freshness" title="Source data freshness" question="Is Cristal answering from up-to-date data?" {...vm}
      table={<DataTable label="All tables" heading={{ title: 'All tables', sub: `Stalest first · ${vm.total} tables · from Unity Catalog last update times` }}
        columns={freshnessCols} rows={vm.rows} emptyText={vm.emptyText} search={vm.search} paging={vm.paging} />}
    />
  );
}

export function TelemetrySection() {
  const vm = useTelemetryVM();
  return (
    <OpsSectionFrame id="telemetry" title="Telemetry health" question="Can we trust the data behind this dashboard, and is trace storage under control?"
      {...vm} granularity={{ value: vm.granularity, onChange: vm.setGranularity }}
      charts={[
        { title: 'Trace linking', sub: 'Share of Cristal calls linked to a trace',
          keys: [{ label: 'Linked', kind: 'line', color: chartColors.series[0] }, { label: `Target ${vm.linkTarget}%`, kind: 'dashed', color: chartColors.target }],
          chart: <TimeChart rows={vm.linkRows} yDomain={[80, 100]} tooltip={vm.linkTooltip} yFormat={v => Math.round(v) + '%'} target={{ value: vm.linkTarget, label: `target ${vm.linkTarget}%` }}
            series={[{ key: 'linked', name: 'Linked', color: chartColors.series[0], kind: 'area' }]} /> },
        { title: 'Storage growth', sub: 'Trace tables in GB, running total · not affected by filters', keys: [{ label: 'Storage used', kind: 'line', color: chartColors.series[0] }],
          chart: <TimeChart rows={vm.storageRows} yDomain={vm.storageDomain} allowDecimals tooltip={r => [Number(r.gb).toFixed(2) + ' GB']} yFormat={v => v.toFixed(2)}
            series={[{ key: 'gb', name: 'Storage used', color: chartColors.series[0], kind: 'area' }]} /> },
      ]}
    />
  );
}

type ReleaseVMRow = ReturnType<typeof useReleasesVM>['rows'][number];
const releaseCols: ColumnDef<ReleaseVMRow, unknown>[] = [
  { id: 'agent', header: 'Agent', cell: c => <span className="whitespace-nowrap">{c.row.original.agent}</span> },
  { id: 'ver', header: 'Version', cell: c => c.row.original.ver },
  { id: 'live', header: 'Live', cell: c => <span className="whitespace-nowrap">{c.row.original.live}</span> },
  { id: 'note', header: 'What changed', meta: { className: 'min-w-[260px]' }, cell: c => c.row.original.note },
  { id: 'q', header: 'Questions', cell: c => c.row.original.questions },
  { id: 'a', header: 'Answered successfully', cell: c => c.row.original.answered },
  { id: 'w', header: 'Average wait', cell: c => <span className="whitespace-nowrap">{c.row.original.wait}</span> },
  { id: 't', header: 'Trust score', cell: c => c.row.original.trust },
  { id: 'c', header: 'Cost per question', cell: c => c.row.original.cpq },
];

export function ReleasesSection() {
  const vm = useReleasesVM();
  return (
    <OpsSectionFrame id="releases" title="Release history" question="Every version of each agent, side by side." {...vm}
      table={<DataTable label="Versions" heading={{ title: 'Versions', sub: 'Newest first · use View by: Versions at the top to compare two in detail' }}
        columns={releaseCols} rows={vm.rows} emptyText="No releases recorded." />}
    />
  );
}
