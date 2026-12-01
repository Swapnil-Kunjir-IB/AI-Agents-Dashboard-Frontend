import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { InfoTip, SectionCard } from '@/components/common';
import { useExecSummaryVM } from '@/viewmodels/executive/useExecSummaryVM';

/** Top of the Executive summary: one sentence, Going well / Needs attention, at-a-glance tiles. */
export function SummaryCard() {
  const vm = useExecSummaryVM();
  if (vm.error) {
    return (
      <SectionCard title="Summary">
        <div className="flex items-center gap-3 text-small text-bad">{vm.error}<Button variant="outline" size="xs" onClick={() => vm.retry()}>Try again</Button></div>
      </SectionCard>
    );
  }
  return (
    <SectionCard title="Summary">
      {vm.loading ? <Skeleton className="h-6 w-3/4" /> : <p className="text-body text-strong">{vm.headline}</p>}

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-md bg-good-bg px-3.5 py-3">
          <div className="text-card-title text-good">Going well</div>
          <ul className="mt-1 list-disc pl-5 text-small text-body">{vm.goingWell.map(t => <li key={t}>{t}</li>)}</ul>
          {!vm.loading && !vm.goingWell.length && <p className="mt-1 text-small text-muted-foreground">Nothing on track in this period.</p>}
        </div>
        <div className="rounded-md bg-bad-bg px-3.5 py-3">
          <div className="text-card-title text-bad">Needs attention</div>
          <ul className="mt-1 list-disc pl-5 text-small text-body">{vm.needsAttention.map(t => <li key={t}>{t}</li>)}</ul>
          {!vm.loading && !vm.needsAttention.length && <p className="mt-1 text-small text-muted-foreground">Nothing needs attention.</p>}
        </div>
      </div>

      <h3 className="mt-5 mb-2 text-card-title text-strong">At a glance</h3>
      <div className="grid gap-3 [grid-template-columns:repeat(auto-fit,minmax(180px,1fr))]">
        {vm.loading
          ? Array.from({ length: 5 }, (_, i) => <Skeleton key={i} className="h-[118px]" />)
          : vm.tiles.map(t => (
            <div key={t.id} className="flex flex-col rounded-md border border-border-subtle bg-muted p-3">
              <div className="flex items-start justify-between gap-2">
                <a href={t.href} className="text-small font-medium text-body no-underline hover:underline">{t.area}</a>
                <InfoTip label={t.area}>{t.info}</InfoTip>
              </div>
              <div className="mt-1 text-kpi text-strong">{t.value}</div>
              <div className="text-caption text-muted-foreground">{t.caption}</div>
              <div className="mt-2"><Badge variant={t.variant}>{t.status}</Badge></div>
            </div>
          ))}
      </div>
    </SectionCard>
  );
}
