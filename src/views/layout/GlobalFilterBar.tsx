import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Skeleton } from '@/components/ui/skeleton';
import { ChipMenu, chipClass, PillChoice } from '@/components/common';
import { useFilterBarVM } from '@/viewmodels/useFilterBarVM';

/** Filter chips shared by all pages: Assistant · View by · Period (or Agent/Version/Compare) · + Filter. */
export function GlobalFilterBar() {
  const vm = useFilterBarVM();
  const [moreOpen, setMoreOpen] = useState(false);

  if (!vm.ready) return <div className="flex gap-2.5"><Skeleton className="h-8 w-40 rounded-full" /><Skeleton className="h-8 w-32 rounded-full" /><Skeleton className="h-8 w-36 rounded-full" /></div>;

  return (
    <section aria-label="Filters for all pages" className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-2">
        <ChipMenu label="Assistant" value={vm.filters.assistant} options={vm.assistantOptions} onChange={vm.setAssistant} />
        <ChipMenu label="View by" value={vm.filters.view} options={vm.viewOptions} onChange={v => vm.setView(v as 'dates' | 'versions')} />

        {vm.window?.isVersions ? (
          <>
            <ChipMenu label="Agent" value={vm.filters.agent} options={vm.agentOptions} onChange={vm.setAgent} />
            <ChipMenu label="Version" value={vm.window.selVer} options={vm.versionOptions} onChange={vm.setVersion} />
            <ChipMenu label="Compare with" value={vm.window.cmpVer} options={vm.compareOptions} onChange={vm.setCompare} />
          </>
        ) : (
          <>
            <ChipMenu value={vm.filters.period} options={vm.periodOptions} onChange={vm.setPeriod} />
            {vm.filters.period === 'custom' && (
              <>
                <ChipMenu label="From" value={vm.customFrom} options={vm.dayOptions} onChange={vm.setCustomFrom} />
                <ChipMenu label="To" value={vm.customTo} options={vm.dayOptions} onChange={vm.setCustomTo} />
              </>
            )}
            <span className={chipClass({ variant: 'static' })} title="Every figure is compared with the period of the same length just before">vs {vm.window?.cmpLabel}</span>
          </>
        )}

        <Popover open={moreOpen} onOpenChange={setMoreOpen}>
          <PopoverTrigger asChild>
            <button type="button" className={chipClass({ variant: 'add', on: moreOpen })}>+ Filter{vm.chips.length ? ` (${vm.chips.length})` : ''}</button>
          </PopoverTrigger>
          <PopoverContent align="start" className="grid w-80 gap-3">
            <div className="relative">
              <label htmlFor="gperson" className="mb-1 block text-caption text-muted-foreground">Find a person</label>
              <Input id="gperson" value={vm.person} placeholder="Type a name…" autoComplete="off" onChange={e => vm.setPerson(e.target.value)} />
              {vm.personSuggestions.length > 0 && (
                <div role="listbox" className="mt-1 rounded-md border p-0.5">
                  {vm.personSuggestions.map(p => (
                    <button key={p} type="button" role="option" aria-selected={false} onClick={() => vm.setPerson(p)}
                      className="block w-full cursor-pointer rounded-sm px-2 py-1.5 text-left text-small hover:bg-accent">{p}</button>
                  ))}
                </div>
              )}
            </div>
            <PillChoice label="Used in" value={vm.filters.channel} options={vm.channelOptions} onChange={vm.setChannel} />
            <PillChoice label="Type of question" value={vm.filters.type} options={vm.typeOptions} onChange={vm.setType} />
            <PillChoice label="Result" value={vm.filters.result} options={vm.resultOptions} onChange={vm.setResult} />
            <div className="flex justify-end"><Button variant="outline" size="xs" onClick={() => setMoreOpen(false)}>Done</Button></div>
          </PopoverContent>
        </Popover>

        {vm.chips.map(c => (
          <button key={c.key} type="button" aria-label={'Remove filter ' + c.label} onClick={c.remove} className={chipClass({ variant: 'remove' })}>{c.label} ✕</button>
        ))}
        {vm.dirty && <Button variant="link" size="xs" className="ml-1 text-small no-underline hover:underline" onClick={vm.reset}>Reset</Button>}

        <span aria-live="polite" className="w-full text-caption tabular-nums text-muted-foreground md:ml-auto md:w-auto">{vm.countLine}</span>
      </div>

      {vm.window?.isVersions && <div className="rounded-md bg-note-bg px-3 py-2 text-[12.5px] text-note">{vm.window.cmpNote}</div>}
      {!vm.window?.isVersions && vm.filters.period === 'custom' && <div className="text-caption text-muted-foreground">{vm.customDaysLine}</div>}
    </section>
  );
}
