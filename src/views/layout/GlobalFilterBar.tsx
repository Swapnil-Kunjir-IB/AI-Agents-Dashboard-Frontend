import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { FilterChip, FilterSelect, NoteBanner, PageContainer, SegmentedControl } from '@/components/common';
import { useFilterBarVM } from '@/viewmodels/useFilterBarVM';

/** Filters shared by all pages: Assistant · (View by, when versions are on) · Period or Agent/Version/Compare · More filters. */
export function GlobalFilterBar() {
  const vm = useFilterBarVM();

  return (
    <section aria-label="Filters for all pages" className="border-b bg-card">
      <PageContainer className="py-3.5">
        {!vm.ready ? (
          <div className="flex gap-3"><Skeleton className="h-14 w-64" /><Skeleton className="h-14 w-40" /><Skeleton className="h-14 w-64" /></div>
        ) : (
          <>
            <div className="flex flex-wrap items-end gap-2.5">
              <FilterSelect className="w-full sm:w-64" label="Assistant" value={vm.filters.assistant} options={vm.assistantOptions} onChange={vm.setAssistant} />
              {vm.canViewByVersion && (
                <SegmentedControl label="View by" value={vm.filters.view} onChange={vm.setView}
                  options={[{ value: 'dates', label: 'Dates' }, { value: 'versions', label: 'Versions' }]} />
              )}

              {vm.window?.isVersions ? (
                <>
                  <FilterSelect className="w-full sm:w-52" label="Agent" value={vm.filters.agent} options={vm.agentOptions} onChange={vm.setAgent} />
                  <FilterSelect className="w-full sm:w-64" label="Version" value={vm.window.selVer} options={vm.versionOptions} onChange={vm.setVersion} />
                  <FilterSelect className="w-full sm:w-48" label="Compare with" value={vm.window.cmpVer} options={vm.compareOptions} onChange={vm.setCompare} />
                </>
              ) : (
                <FilterSelect className="w-full sm:w-64" label="Period" value={vm.filters.period} options={vm.periodOptions} onChange={vm.setPeriod} />
              )}

              <Button variant="outline" aria-expanded={vm.moreOpen} onClick={vm.toggleMore}>{vm.moreLabel} {vm.moreOpen ? '▴' : '▾'}</Button>
              <Button variant="outline" onClick={vm.reset}>Reset</Button>

              <div className="flex flex-1 basis-64 flex-wrap items-center justify-end gap-1.5 text-caption text-muted-foreground">
                {vm.chips.map(c => <FilterChip key={c.key} label={c.label} onRemove={c.remove} />)}
                <span aria-live="polite">{vm.countLine}</span>
              </div>
            </div>

            {vm.window?.isVersions && <NoteBanner className="mt-2.5">{vm.window.cmpNote}</NoteBanner>}

            {!vm.window?.isVersions && vm.filters.period === 'custom' && (
              <div className="mt-2.5 grid gap-2.5 rounded-md border border-dashed border-input p-2.5 sm:grid-cols-[repeat(auto-fit,minmax(170px,1fr))]">
                <div><Label htmlFor="from">From</Label>
                  <Input id="from" type="date" min={vm.dateMin} max={vm.dateMax} value={vm.customFrom} onChange={e => vm.setCustomFrom(e.target.value)} /></div>
                <div><Label htmlFor="to">To</Label>
                  <Input id="to" type="date" min={vm.dateMin} max={vm.dateMax} value={vm.customTo} onChange={e => vm.setCustomTo(e.target.value)} /></div>
                <div className="self-end pb-2 text-caption text-muted-foreground">{vm.customDaysLine}</div>
              </div>
            )}

            {vm.moreOpen && (
              <div className="mt-2.5 grid gap-2.5 border-t border-dashed border-input pt-2.5 sm:grid-cols-[repeat(auto-fit,minmax(190px,1fr))]">
                <div className="relative">
                  <Label htmlFor="person">Find a person</Label>
                  <Input id="person" value={vm.person} placeholder="Type a name or email…" autoComplete="off" onChange={e => vm.setPerson(e.target.value)} />
                  {vm.personSuggestions.length > 0 && (
                    <div role="listbox" className="absolute z-40 mt-1 w-full rounded-md border bg-popover p-1 shadow-menu">
                      {vm.personSuggestions.map(p => (
                        <button key={p} type="button" role="option" aria-selected={false} onClick={() => vm.setPerson(p)}
                          className="block w-full cursor-pointer rounded-sm px-2.5 py-2 text-left text-small hover:bg-muted">{p}</button>
                      ))}
                    </div>
                  )}
                </div>
                <FilterSelect label="Used in" value={vm.filters.channel} options={vm.channelOptions} onChange={vm.setChannel} />
                <FilterSelect label="Type of question" value={vm.filters.type} options={vm.typeOptions} onChange={vm.setType} />
                <FilterSelect label="Result" value={vm.filters.result} options={vm.resultOptions} onChange={vm.setResult} />
              </div>
            )}
          </>
        )}
      </PageContainer>
    </section>
  );
}
