import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { chartColors } from '@/theme/chartColors';

export type LegendKind = 'line' | 'dashed' | 'box' | 'marker' | 'weekend';
export interface LegendKey { label: string; kind: LegendKind; color: string }

export interface ChartTab {
  title: string;
  sub?: string;
  keys?: LegendKey[];
  /** Agent update lines drawn on this chart (adds the legend key). */
  hasReleases?: boolean;
  /** Shade weekends (adds the legend key). */
  weekends?: boolean;
  /** Overrides the range shown top right ("1 – 30 Nov"). */
  range?: string;
  /** One line under the chart. */
  legend?: string;
  chart: ReactNode;
}

interface ChartSwitchProps {
  tabs: ChartTab[];
  index?: number;
  onIndex?: (i: number) => void;
  /** Local options shown top right (e.g. Users | Conversations | Questions). */
  extra?: ReactNode;
  /** Date range of the chart, top right. */
  range?: string;
}

function Swatch({ kind, color }: { kind: LegendKind; color: string }) {
  if (kind === 'box') return <span className="inline-block size-2.5 rounded-xs" style={{ background: color }} />;
  if (kind === 'weekend') return <span className="inline-block size-2.5 rounded-xs border border-border-subtle" style={{ background: color }} />;
  if (kind === 'marker') return <span className="inline-block h-3 w-0 border-l border-dashed" style={{ borderColor: color }} />;
  return <span className="inline-block w-4 border-t-2" style={{ borderColor: color, borderTopStyle: kind === 'dashed' ? 'dashed' : 'solid' }} />;
}

/** One chart at a time: small tabs (or a title), range and options on the right, subtitle, chart, legend. */
export function ChartSwitch({ tabs, index = 0, onIndex, extra, range }: ChartSwitchProps) {
  if (!tabs.length) return null;
  const i = Math.min(index, tabs.length - 1), t = tabs[i];
  const keys = [
    ...(t.keys ?? []),
    ...(t.weekends ? [{ label: 'Weekend', kind: 'weekend' as const, color: chartColors.weekend }] : []),
    ...(t.hasReleases ? [{ label: 'Agent update', kind: 'marker' as const, color: chartColors.releaseMarker }] : []),
  ];
  return (
    <figure className="m-0 min-w-0">
      <figcaption className="mb-2 flex flex-wrap items-end justify-between gap-3 text-caption text-muted-foreground">
        {tabs.length > 1 ? (
          <div role="group" aria-label="Chart" className="flex flex-wrap gap-4">
            {tabs.map((x, j) => (
              <button key={x.title} type="button" aria-pressed={j === i} onClick={() => onIndex?.(j)}
                className={cn('cursor-pointer border-b-2 border-transparent pb-[3px] text-[12.5px] outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  j === i ? 'border-primary font-semibold text-strong' : 'text-muted-foreground hover:text-strong')}>
                {x.title}
              </button>
            ))}
          </div>
        ) : <span className="text-[12.5px] font-semibold text-strong">{t.title}</span>}
        <span className="flex flex-wrap items-center gap-3">{extra}<span>{t.range ?? range}</span></span>
      </figcaption>
      {t.sub && <div className="-mt-0.5 mb-2.5 text-caption text-muted-foreground">{t.sub}</div>}
      {t.chart}
      {keys.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-x-3.5 gap-y-1 text-caption text-muted-foreground">
          {keys.map(k => <span key={k.label} className="inline-flex items-center gap-1"><Swatch kind={k.kind} color={k.color} />{k.label}</span>)}
        </div>
      )}
      {t.legend && <div className="mt-1.5 text-caption text-muted-foreground">{t.legend}</div>}
    </figure>
  );
}
