import { XIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DataTable, Panel } from '@/components/common';
import { cn } from '@/lib/utils';
import { useIssuesVM } from '@/viewmodels/operations/useIssuesVM';
import { issueColumns } from './issueColumns';

/** Operations › Issues: select a list to see its questions; View opens the conversation. */
export function IssuesSection() {
  const vm = useIssuesVM();
  const selected = vm.boxes.find(b => b.selected);
  return (
    <Panel title="Issues" question="What went wrong, and which questions need someone to look at them?" labelledBy="tab-issues">
      {vm.countsError && <p className="text-small text-bad">{vm.countsError}</p>}
      <div>
        <div role="group" aria-label="Lists" className="grid border-y border-border-subtle [grid-template-columns:repeat(auto-fill,minmax(150px,1fr))]">
          {vm.boxes.map(b => (
            <button
              key={b.key} type="button" aria-pressed={b.selected} onClick={b.select} title={b.info}
              className={cn('-mt-px flex cursor-pointer flex-col gap-0.5 border-t-2 border-transparent py-3 pr-3 pl-2.5 text-left outline-none hover:bg-hover focus-visible:ring-2 focus-visible:ring-ring',
                b.selected && 'border-primary bg-accent')}
            >
              <span className="text-kpi tabular-nums text-strong">{b.count}</span>
              <span className={cn('text-caption', b.selected ? 'font-semibold text-strong' : 'text-muted-foreground')}>{b.label}</span>
            </button>
          ))}
        </div>
        {selected && <p className="mt-3 text-caption text-muted-foreground">{selected.info}</p>}
      </div>

      {vm.focusNote && (
        <div className="flex flex-wrap items-center gap-2.5 rounded-md bg-note-bg px-3 py-2 text-small text-note">
          <span>{vm.focusNote}</span>
          <Button variant="outline" size="xs" onClick={vm.backToExecutive}>← Back to Executive summary</Button>
          <Button variant="outline" size="xs" onClick={vm.clearFocus}>Clear<XIcon className="size-3" /></Button>
        </div>
      )}

      {vm.error ? (
        <div className="flex items-center gap-3 text-small text-bad">{vm.error}<Button variant="outline" size="xs" onClick={vm.retry}>Try again</Button></div>
      ) : (
        <DataTable
          label={vm.title} heading={{ title: vm.title, sub: vm.sub }} columns={issueColumns(vm.box)} rows={vm.rows} onOpen={vm.open} loading={vm.loading}
          emptyText={vm.emptyText} search={vm.search} paging={vm.paging}
        />
      )}
    </Panel>
  );
}
