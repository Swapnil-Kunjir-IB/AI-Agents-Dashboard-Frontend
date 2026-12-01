import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { BlockTitle, BreakdownBars, ChipMenu, chipClass, FiguresTable, FigureStrip, Panel, PillChoice, SegmentedControl, SideNav } from '@/components/common';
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
  const [sel, setSel] = useState('a');
  const [by, setBy] = useState('day');
  const [pill, setPill] = useState('all');
  const [chip, setChip] = useState('30');
  return (
    <div className="flex flex-col gap-6">
      <Panel title="Semantic colours" question="Use these (as Tailwind classes such as text-good or bg-note-bg). Never write a colour in a page.">
        <div className={grid}>{semanticTokens.map(t => <Swatch key={t.name} {...t} />)}</div>
      </Panel>
      <Panel title="Chart colours" question="Recharts reads these through src/theme/chartColors.ts.">
        <div className={grid}>{chartTokens.map(t => <Swatch key={t.name} {...t} />)}</div>
      </Panel>
      <Panel title="Palette" question="Raw colours from the v2 design. Semantic tokens point at these; components don't use them directly.">
        <div className={grid}>{paletteTokens.map(t => <Swatch key={t.name} {...t} />)}</div>
      </Panel>
      <Panel title="Typography" question="Inter. Use the class names, not pixel sizes.">
        <div className="flex flex-col gap-3">
          {typeScale.map(t => (
            <div key={t.cls} className="flex flex-wrap items-baseline gap-4 border-b border-border-subtle pb-3">
              <code className="w-40 text-caption text-muted-foreground">{t.cls}</code>
              <span className={t.cls + ' text-strong'}>{t.use}</span>
            </div>
          ))}
        </div>
      </Panel>
      <Panel title="Common components" question="Reusable building blocks in src/components/common and src/components/ui.">
        <div className="flex flex-wrap items-center gap-2">
          <Button>Primary</Button><Button variant="outline">Outline</Button><Button variant="link">Link</Button>
          <ChipMenu label="Assistant" value="Cristal" options={[{ value: 'Cristal', label: 'Cristal' }, { value: 'EWI', label: 'EWI', hint: 'coming later' }]} onChange={() => {}} />
          <ChipMenu value={chip} options={[{ value: '7', label: 'Last 7 days' }, { value: '30', label: 'Last 30 days' }]} onChange={setChip} />
          <button type="button" className={chipClass({ variant: 'add' })}>+ Filter</button>
          <button type="button" className={chipClass({ variant: 'remove' })}>Microsoft Teams ✕</button>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <SegmentedControl label="Show by" value={by} onChange={setBy} options={[{ value: 'day', label: 'Day' }, { value: 'week', label: 'Week' }]} />
          <PillChoice label="Result" value={pill} onChange={setPill} options={[{ value: 'all', label: 'All' }, { value: 'ok', label: 'Answered' }, { value: 'fail', label: 'Failed' }]} />
          <Badge variant="good">On track</Badge><Badge variant="warn">Watch</Badge><Badge variant="bad">Needs attention</Badge><Badge variant="note">Cristal v1.4</Badge>
        </div>
        <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
          <SideNav label="Example areas" selected={sel} onSelect={setSel} items={[
            { id: 'a', name: 'Adoption', value: '14', status: 'Growing', tone: 'good', detail: '▲ from 7', detailTone: 'good' },
            { id: 'b', name: 'Reliability', value: '91%', status: 'Watch', tone: 'watch', detail: '▼ from 94%', detailTone: 'bad' },
            { id: 'c', name: 'SQL health', value: '84%', status: 'Needs attention', tone: 'bad', detail: 'right first time' },
            { id: 'd', name: 'Usage patterns', value: '14:00', status: 'Busiest weekday Wed', tone: 'neutral', detail: 'busiest hour' },
          ]} />
          <div className="flex flex-col gap-6">
            <FigureStrip items={[
              { key: '1', label: 'Active users', value: '14', sub: '▲ from 7', trend: 'good', info: 'People who asked at least one question in the period.' },
              { key: '2', label: 'Failed questions', value: '19', sub: '▲ from 12', trend: 'bad', info: 'Questions that got no answer because of an error.' },
              { key: '3', label: 'Reviewer agreement', value: '—', sub: 'How often reviewers agree', badge: 'Needs human reviews' },
            ]} />
            <div className="grid gap-8 md:grid-cols-2">
              <div><BlockTitle title="More figures" /><FiguresTable items={[{ key: 'n', label: 'New users', value: '7', sub: 'no change' }, { key: 'q', label: 'Questions asked', value: '225', sub: '▲ from 108', trend: 'good' }]} /></div>
              <div><BlockTitle title="Most-asked-about data" sub="Company-data questions by business area" />
                <BreakdownBars items={[{ label: 'Orders', value: 52 }, { label: 'Customers', value: 49 }, { label: 'Nations', value: 18 }]} format={String} onSelect={() => {}} /></div>
            </div>
          </div>
        </div>
        <div className="rounded-md bg-note-bg px-3 py-2 text-small text-note"><strong>Cristal v1.4</strong> · 18 Nov: Same AI model. Added the Exposure tables.</div>
      </Panel>
    </div>
  );
}
