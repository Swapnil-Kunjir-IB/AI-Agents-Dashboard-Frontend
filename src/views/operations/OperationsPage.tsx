import { IssuesSection } from './IssuesSection';
import { FailuresSection, PerformanceSection } from './sections/WarningsPerformanceFailures';
import { ConsumptionSection, QualityChecksSection, SqlHealthSection } from './sections/SqlQualityConsumption';
import { DataFreshnessSection, ReleasesSection, TelemetrySection, UsageSection } from './sections/UsageFreshnessTelemetryReleases';

const SECTIONS = [
  { id: 'issues', label: 'Issues' },
  { id: 'performance', label: 'Performance' },
  { id: 'failures', label: 'Failures and errors' },
  { id: 'sql-health', label: 'SQL health' },
  { id: 'quality-checks', label: 'Quality checks and review' },
  { id: 'consumption', label: 'Consumption and cost' },
  { id: 'usage', label: 'Usage patterns' },
  { id: 'data-freshness', label: 'Source data freshness' },
  { id: 'telemetry', label: 'Telemetry health' },
  { id: 'releases', label: 'Release history' },
];

/**
 * Operations: section links, then every section. Each section loads on its own.
 * Early warnings is left out until its thresholds are agreed (EarlyWarningsSection is kept to add back).
 */
export function OperationsPage() {
  return (
    <div className="flex flex-col gap-4">
      <nav aria-label="Operations sections" className="flex flex-wrap gap-x-4 gap-y-1 rounded-md border bg-card px-4 py-2.5 text-small">
        {SECTIONS.map(s => <a key={s.id} href={'#' + s.id}>{s.label}</a>)}
      </nav>
      <IssuesSection />
      <PerformanceSection />
      <FailuresSection />
      <SqlHealthSection />
      <QualityChecksSection />
      <ConsumptionSection />
      <UsageSection />
      <DataFreshnessSection />
      <TelemetrySection />
      <ReleasesSection />
    </div>
  );
}
