import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { AgentUpdates, SideNav, SideRail } from '@/components/common';
import type { OpsAreaId } from '@/models';
import { useAgentUpdatesVM } from '@/viewmodels/useAgentUpdatesVM';
import { useOpsSummaryVM } from '@/viewmodels/operations/useOpsSummaryVM';
import { IssuesSection } from './IssuesSection';
import { EarlyWarningsSection, FailuresSection, PerformanceSection } from './sections/WarningsPerformanceFailures';
import { ConsumptionSection, QualityChecksSection, SqlHealthSection } from './sections/SqlQualityConsumption';
import { DataFreshnessSection, ReleasesSection, TelemetrySection, UsageSection } from './sections/UsageFreshnessTelemetryReleases';

const PANELS: Record<OpsAreaId, () => React.JSX.Element> = {
  issues: IssuesSection, 'early-warnings': EarlyWarningsSection, performance: PerformanceSection, failures: FailuresSection,
  'sql-health': SqlHealthSection, 'quality-checks': QualityChecksSection, consumption: ConsumptionSection, usage: UsageSection,
  'data-freshness': DataFreshnessSection, telemetry: TelemetrySection, releases: ReleasesSection,
};

/** Operations: one sentence and every area grouped on the left, the selected area on the right. Each area loads on its own. */
export function OperationsPage() {
  const vm = useOpsSummaryVM();
  const updates = useAgentUpdatesVM();
  const Selected = PANELS[vm.selected] ?? IssuesSection;
  const l = vm.lede;

  return (
    <div className="flex flex-col items-start gap-6 lg:flex-row">
      <SideRail
        lede={vm.error
          ? <span className="flex items-center gap-3 text-small text-bad">{vm.error}<Button variant="outline" size="xs" onClick={vm.retry}>Try again</Button></span>
          : l ? <>Operations for the <b>{l.period}</b>: <b>{l.questions}</b> questions, <b>{l.failed}</b> failed, <b>{l.waitingReview}</b> answers waiting for review.</>
            : <Skeleton className="h-16" />}
      >
        <SideNav label="Operations areas" items={vm.items} selected={vm.selected} onSelect={vm.select} groups={vm.groups} />
        <AgentUpdates items={updates} />
      </SideRail>
      <Selected />
    </div>
  );
}
