import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { FilterChip, FilterSelect, NoteBanner, SectionCard, SegmentedControl, StatBox } from '@/components/common';
import { chartTokens, paletteTokens, semanticTokens, typeScale } from '@/theme/tokenCatalog';

const Swatch = ({ name, cssVar, use }: { name: string; cssVar: string; use?: string }) => (
  <div className="flex items-center gap-3">
    <div className="size-10 shrink-0 rounded-md border" style={{ background: `var(${cssVar})` }} />
    <div className="min-w-0">
      <div className="text-small font-medium text-strong">{name}</div>
      <div className="truncate text-caption text-muted-foreground">{use ?? cssVar}</div>
    </div>
  </div>
);

const grid = 'grid gap-3 sm:grid-cols-[repeat(auto-fill,minmax(220px,1fr))]';

/** Every colour, text style and common component in one place. Open at /style-guide. */
export function StyleGuidePage() {
  return (
    <div className="flex flex-col gap-4">
      <SectionCard title="Semantic colours" question="Use these (as Tailwind classes such as text-good or bg-note-bg). Never write a colour in a page.">
        <div className={grid}>{semanticTokens.map(t => <Swatch key={t.name} {...t} />)}</div>
      </SectionCard>
      <SectionCard title="Chart colours" question="Recharts reads these through src/theme/chartColors.ts.">
        <div className={grid}>{chartTokens.map(t => <Swatch key={t.name} {...t} />)}</div>
      </SectionCard>
      <SectionCard title="Palette" question="Raw colours from the IA v3 design. Semantic tokens point at these; components don't use them directly.">
        <div className={grid}>{paletteTokens.map(t => <Swatch key={t.name} {...t} />)}</div>
      </SectionCard>
      <SectionCard title="Typography" question="Inter. Use the class names, not pixel sizes.">
        <div className="flex flex-col gap-3">
          {typeScale.map(t => (
            <div key={t.cls} className="flex flex-wrap items-baseline gap-4 border-b border-border-subtle pb-3">
              <code className="w-40 text-caption text-muted-foreground">{t.cls}</code>
              <span className={t.cls + ' text-strong'}>{t.use}</span>
            </div>
          ))}
        </div>
      </SectionCard>
      <SectionCard title="Common components" question="Reusable building blocks in src/components/common and src/components/ui.">
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap gap-2">
            <Button>Primary</Button><Button variant="outline">Outline</Button><Button variant="secondary">Secondary</Button>
            <Button variant="ghost">Ghost</Button><Button variant="link">Link</Button><Button variant="destructive">Destructive</Button>
            <FilterChip label="Microsoft Teams" onRemove={() => {}} />
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge>Default</Badge><Badge variant="good">Going well</Badge><Badge variant="bad">Needs attention</Badge>
            <Badge variant="warn">Sample data</Badge><Badge variant="note">Cristal v1.4</Badge>
          </div>
          <div className="flex flex-wrap items-end gap-3">
            <FilterSelect className="w-60" label="Filter select" value="a" onChange={() => {}} options={[{ value: 'a', label: 'Option A' }, { value: 'b', label: 'Option B' }]} />
            <SegmentedControl label="Segmented control" value="s" onChange={() => {}} options={[{ value: 's', label: 'Summary' }, { value: 'f', label: 'Full detail' }]} />
          </div>
          <div className={grid}>
            <StatBox label="Active users" value="14" sub="▲ Up 3 from 11 · previous 30 days" trend="good" info="People who asked at least one question in the period." />
            <StatBox label="Failed questions" value="19" sub="▲ Up 7 from 12 · previous 30 days" trend="bad" info="Questions that got no answer because of an error." />
          </div>
          <NoteBanner accent><strong>Cristal v1.4</strong> · 18 Nov: Same AI model. Added the Exposure tables.</NoteBanner>
        </div>
      </SectionCard>
    </div>
  );
}
