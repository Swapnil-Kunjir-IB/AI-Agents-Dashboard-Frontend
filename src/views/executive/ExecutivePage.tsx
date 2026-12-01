import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { AgentUpdates, SideNav, SideRail } from '@/components/common';
import type { ExecSectionId } from '@/models';
import { useAgentUpdatesVM } from '@/viewmodels/useAgentUpdatesVM';
import { useExecSummaryVM } from '@/viewmodels/executive/useExecSummaryVM';
import { AdoptionSection } from './AdoptionSection';
import { CostSection } from './CostSection';
import { ExperienceSection } from './ExperienceSection';
import { QualitySection } from './QualitySection';
import { ReliabilitySection } from './ReliabilitySection';

const PANELS: Record<ExecSectionId, () => React.JSX.Element> = {
  adoption: AdoptionSection, quality: QualitySection, experience: ExperienceSection, reliability: ReliabilitySection, cost: CostSection,
};

/** Executive summary: one sentence and the five areas on the left, the selected area on the right. */
export function ExecutivePage() {
  const vm = useExecSummaryVM();
  const updates = useAgentUpdatesVM();
  const Selected = PANELS[vm.selected as ExecSectionId] ?? AdoptionSection;
  const h = vm.headline;

  return (
    <div className="flex flex-col items-start gap-6 lg:flex-row">
      <SideRail
        lede={vm.error
          ? <span className="flex items-center gap-3 text-small text-bad">{vm.error}<Button variant="outline" size="xs" onClick={() => vm.retry()}>Try again</Button></span>
          : h ? <>Copilot answered <b>{h.answered}</b> questions for <b>{h.people}</b> {h.period}. {h.rest} <b>{h.spend}</b>.</> : <Skeleton className="h-20" />}
      >
        <SideNav label="Areas" items={vm.items} selected={vm.selected} onSelect={vm.select} loading={vm.loading} />
        <AgentUpdates items={updates} />
      </SideRail>
      <Selected />
    </div>
  );
}
