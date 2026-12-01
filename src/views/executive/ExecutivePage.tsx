import { AdoptionSection } from './AdoptionSection';
import { CostSection } from './CostSection';
import { ExperienceSection } from './ExperienceSection';
import { QualitySection } from './QualitySection';
import { ReliabilitySection } from './ReliabilitySection';
import { SummaryCard } from './SummaryCard';

/** Executive summary: summary card, then one section per area. Each section loads on its own. */
export function ExecutivePage() {
  return (
    <div className="flex flex-col gap-4">
      <SummaryCard />
      <AdoptionSection />
      <QualitySection />
      <ExperienceSection />
      <ReliabilitySection />
      <CostSection />
    </div>
  );
}
