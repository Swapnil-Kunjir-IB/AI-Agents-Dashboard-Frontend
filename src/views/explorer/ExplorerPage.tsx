import { SearchIcon } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CollapsiblePanel, FilterSelect } from '@/components/common';
import { cn } from '@/lib/utils';
import { useExplorerVM } from '@/viewmodels/explorer/useExplorerVM';
import { DrillBanner } from '@/views/layout/DrillBanner';

const Restricted = () => <span className="text-muted-foreground italic">Restricted</span>;
const Loading = () => <div className="flex flex-col gap-2">{Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-14" />)}</div>;
const ErrorLine = ({ text }: { text: string }) => <p className="text-small text-bad">{text}</p>;

const itemClass = (selected: boolean) =>
  cn('mb-1.5 block w-full cursor-pointer rounded-md border px-3 py-2.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring',
    selected ? 'border-ring bg-accent' : 'border-border-subtle bg-card hover:border-input');

/** Conversation explorer: search and filters, then four panels from left to right. */
export function ExplorerPage() {
  const vm = useExplorerVM();
  const p = vm.panels;

  return (
    <div className="flex flex-col gap-3">
      <DrillBanner page="explorer" />

      <div className="flex flex-wrap items-end gap-2.5 rounded-lg border bg-card p-3.5">
        <div className="relative min-w-[240px] flex-[2_1_280px]">
          <SearchIcon className="pointer-events-none absolute top-2.5 left-2.5 size-4 text-muted-foreground" />
          <Input className="pl-8" value={vm.search} onChange={e => vm.setSearch(e.target.value)}
            placeholder="Search a person, email, question, conversation ID or trace ID…" aria-label="Search conversations" />
        </div>
        {vm.filterSelects.map(f => (
          <FilterSelect key={f.key} className="min-w-[150px] flex-[1_1_160px]" label={f.label} value={f.value} options={f.options} onChange={v => vm.setSelect(f.key, v)} />
        ))}
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-stretch">
        {/* 1 · Conversations */}
        <CollapsiblePanel {...p.conversations} onToggle={p.conversations.toggle} grow={0.9}>
          {vm.listError ? <ErrorLine text={vm.listError} /> : vm.listLoading ? <Loading /> : (
            <>
              <p className="mb-2 text-caption text-muted-foreground">{vm.countText}</p>
              {vm.noResults && <p className="py-6 text-center text-small text-muted-foreground">No conversations match. Try another search or filter.</p>}
              {vm.conversations.map(c => (
                <button key={c.id} type="button" className={itemClass(c.selected)} onClick={c.select} aria-pressed={c.selected}>
                  <div className="text-small font-semibold text-strong">{c.person}</div>
                  <div className="text-caption text-muted-foreground">{c.meta}</div>
                  <div className="mt-1 flex flex-wrap gap-2 text-caption">
                    <span className="text-regular">{c.questions}</span>
                    {c.problems && <span className="text-bad">{c.problems}</span>}
                  </div>
                </button>
              ))}
              {vm.hasMore && <Button variant="outline" size="xs" className="mt-1 w-full" onClick={vm.loadMore} disabled={vm.loadingMore}>{vm.loadingMore ? 'Loading…' : 'Load 50 more'}</Button>}
            </>
          )}
        </CollapsiblePanel>

        {/* 2 · Questions */}
        <CollapsiblePanel {...p.questions} onToggle={p.questions.toggle} grow={1.1}>
          {vm.detailError ? <ErrorLine text={vm.detailError} /> : vm.detailLoading ? <Loading /> : (
            <>
              <div className="mb-3">
                <div className="text-small font-semibold text-strong">{vm.convHead}</div>
                <div className="text-caption text-muted-foreground">{vm.convMeta}</div>
              </div>
              {vm.turns.map(t => (
                <button key={t.id} type="button" className={itemClass(t.selected)} onClick={t.select} aria-pressed={t.selected}>
                  <div className="flex items-center justify-between gap-2 text-caption text-muted-foreground">
                    <span>{t.n} · {t.time}</span><Badge variant={t.variant}>{t.outcome}</Badge>
                  </div>
                  <div className="mt-1 text-small font-medium text-strong">{t.question ?? <Restricted />}</div>
                  <div className="mt-1 text-caption text-regular">{t.answer ?? <Restricted />}</div>
                  <div className="mt-1 text-caption text-muted-foreground">{t.meta}</div>
                </button>
              ))}
            </>
          )}
        </CollapsiblePanel>

        {/* 3 · End-to-end flow */}
        <CollapsiblePanel {...p.flow} onToggle={p.flow.toggle} grow={1.5}>
          {vm.flowError ? <ErrorLine text={vm.flowError} /> : vm.flowLoading ? <Loading /> : (
            <>
              <div className="mb-3">
                <div className="text-small font-semibold text-strong">{vm.turnHead ?? <Restricted />}</div>
                <div className="text-caption break-all text-muted-foreground">{vm.turnMeta}</div>
                <div className="mt-1 text-caption text-regular">{vm.split}</div>
              </div>
              <div className="mb-1 grid grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_64px] gap-2 px-2 text-caption font-semibold text-muted-foreground">
                <span>Step</span><span>Timeline</span><span className="text-right">Time</span>
              </div>
              <ul className="m-0 list-none p-0" aria-label="Steps">
                {vm.spans.map(x => (
                  <li key={x.index}>
                    <button type="button" onClick={x.select} aria-pressed={x.selected}
                      className={cn('grid w-full cursor-pointer grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_64px] items-center gap-2 rounded-sm px-2 py-1.5 text-left text-small outline-none focus-visible:ring-2 focus-visible:ring-ring',
                        x.selected ? 'bg-accent' : 'hover:bg-muted')}>
                      <span className="flex min-w-0 items-center gap-1.5" style={{ paddingLeft: x.depth * 14 }}>
                        <span className={cn('shrink-0 rounded-sm px-1 text-[10px] font-bold', x.source === 'Cristal' ? 'bg-source-cristal-bg text-source-cristal' : 'bg-source-copilot-bg text-source-copilot')}>{x.source}</span>
                        <span className={cn('truncate', x.status !== 'OK' && 'font-semibold text-bad')}>{x.name}</span>
                      </span>
                      <span className="relative h-4" aria-hidden="true">
                        <span className={cn('absolute top-0.5 bottom-0.5 rounded-xs',
                          x.status === 'ERROR' ? 'bg-trace-error' : x.status === 'UNKNOWN' ? 'bg-[repeating-linear-gradient(45deg,var(--trace-unknown)_0_4px,transparent_4px_8px)]' : x.source === 'Cristal' ? 'bg-trace-cristal' : 'bg-trace-copilot')}
                          style={{ left: x.left + '%', width: x.width + '%' }} />
                      </span>
                      <span className="text-right text-caption text-regular">{x.duration}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </CollapsiblePanel>

        {/* 4 · Step details */}
        <CollapsiblePanel {...p.details} onToggle={p.details.toggle} grow={1.2}>
          {vm.span && (
            <>
              <div className="mb-2">
                <div className="text-small font-semibold text-strong">{vm.span.name}</div>
                <div className="text-caption text-muted-foreground">{vm.span.meta}</div>
              </div>
              {vm.span.error && <div className="mb-3 rounded-md bg-bad-bg px-3 py-2 font-mono text-caption break-words text-bad">{vm.span.error}</div>}
              <Tabs value={vm.detailTab} onValueChange={vm.setDetailTab}>
                <TabsList><TabsTrigger value="io">Inputs / Outputs</TabsTrigger><TabsTrigger value="attributes">Attributes</TabsTrigger></TabsList>
                <TabsContent value="io" className="flex flex-col gap-3">
                  {(['Input', 'Output'] as const).map(k => {
                    const v = k === 'Input' ? vm.span!.input : vm.span!.output;
                    return (
                      <div key={k}>
                        <div className="mb-1 text-caption font-semibold text-muted-foreground">{k}</div>
                        <pre className="m-0 rounded-md border border-border-subtle bg-muted p-2.5 font-mono text-caption whitespace-pre-wrap break-words text-strong">{v ?? 'Restricted for your role'}</pre>
                      </div>
                    );
                  })}
                </TabsContent>
                <TabsContent value="attributes">
                  <dl className="m-0 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1.5 text-small">
                    {vm.span.attributes.map(([k, v]) => (
                      <div key={k} className="contents"><dt className="text-muted-foreground">{k}</dt><dd className="m-0 break-all text-strong">{v}</dd></div>
                    ))}
                  </dl>
                </TabsContent>
              </Tabs>
            </>
          )}
        </CollapsiblePanel>
      </div>
    </div>
  );
}
