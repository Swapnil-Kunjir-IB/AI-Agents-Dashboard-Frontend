import { XIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DataTable, InfoTip, NoteBanner, SectionCard } from '@/components/common';
import { cn } from '@/lib/utils';
import { useIssuesVM } from '@/viewmodels/operations/useIssuesVM';
import { issueColumns } from './issueColumns';

/** Operations › Issues: select a box to list its questions; View opens the conversation. */
export function IssuesSection() {
  const vm = useIssuesVM();
  return (
    <SectionCard id="issues" title="Issues" question="What went wrong">
      {vm.countsError && <p className="mb-3 text-small text-bad">{vm.countsError}</p>}
      <div className="grid gap-3 [grid-template-columns:repeat(auto-fit,minmax(170px,1fr))]" role="group" aria-label="Issue lists">
        {vm.boxes.map(b => (
          <div key={b.key} className="relative">
            <button
              type="button" aria-pressed={b.selected} onClick={b.select}
              className={cn('h-full min-h-[96px] w-full cursor-pointer rounded-md border-2 p-3 pr-9 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring',
                b.selected ? 'border-ring bg-accent' : 'border-border-subtle bg-muted hover:border-input')}
            >
              <div className="text-small font-medium text-regular">{b.label}</div>
              <div className="mt-1 text-kpi text-strong">{b.count}</div>
            </button>
            <div className="absolute top-2.5 right-2.5"><InfoTip label={b.label}>{b.info}</InfoTip></div>
          </div>
        ))}
      </div>

      <div className="mt-4 rounded-md border border-border-subtle p-3.5">
        {vm.focusNote && (
          <NoteBanner className="mb-3 flex flex-wrap items-center gap-2.5">
            <span>{vm.focusNote}</span>
            <Button variant="outline" size="xs" onClick={vm.backToExecutive}>← Back to Executive summary</Button>
            <Button variant="outline" size="xs" onClick={vm.clearFocus}>Clear<XIcon className="size-3" /></Button>
          </NoteBanner>
        )}
        <div className="mb-2.5">
          <h3 className="text-card-title text-strong">{vm.title}</h3>
          <p className="text-caption text-muted-foreground">{vm.sub}</p>
        </div>
        {vm.error ? (
          <div className="flex items-center gap-3 text-small text-bad">{vm.error}<Button variant="outline" size="xs" onClick={vm.retry}>Try again</Button></div>
        ) : (
          <DataTable
            label={vm.title} columns={issueColumns(vm.box)} rows={vm.rows} onOpen={vm.open} loading={vm.loading}
            emptyText={vm.emptyText} search={vm.search} paging={vm.paging}
          />
        )}
      </div>
    </SectionCard>
  );
}
