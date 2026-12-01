import type { ReactNode } from 'react';
import { NoteBanner } from '@/components/common/NoteBanner';
import type { ReleaseMarker } from '@/lib/chartData';
import { chartColors } from '@/theme/chartColors';

export type LegendKind = 'line' | 'dashed' | 'box' | 'marker';
export interface LegendKey { label: string; kind: LegendKind; color: string }

interface ChartCardProps {
  title: string;
  sub?: string;
  keys?: LegendKey[];
  /** Agent updates on this chart: a dotted line on the chart and a visible note underneath. */
  releases?: ReleaseMarker[];
  /** One line under the chart, e.g. how to read it or what selecting does. */
  legend?: string;
  children: ReactNode;
}

function Swatch({ kind, color }: { kind: LegendKind; color: string }) {
  if (kind === 'box') return <span className="inline-block size-3 rounded-sm" style={{ background: color }} />;
  if (kind === 'marker') return <span className="inline-block h-3.5 w-0 border-l-2 border-dotted" style={{ borderColor: color }} />;
  return <span className="inline-block w-5 border-t-3" style={{ borderColor: color, borderTopStyle: kind === 'dashed' ? 'dashed' : 'solid' }} />;
}

/** Frame for every chart: title, subtitle, chart, legend keys, agent update notes, one-line legend. */
export function ChartCard({ title, sub, keys = [], releases = [], legend, children }: ChartCardProps) {
  const allKeys = releases.length ? [...keys, { label: 'Agent update', kind: 'marker' as const, color: chartColors.releaseMarker }] : keys;
  return (
    <figure className="m-0 flex min-w-0 flex-col rounded-md border border-border-subtle p-3.5">
      <figcaption className="mb-2">
        <div className="text-card-title text-strong">{title}</div>
        {sub && <div className="text-caption text-muted-foreground">{sub}</div>}
      </figcaption>
      {children}
      {allKeys.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-caption text-body">
          {allKeys.map(k => <span key={k.label} className="inline-flex items-center gap-1.5"><Swatch kind={k.kind} color={k.color} />{k.label}</span>)}
        </div>
      )}
      {releases.length > 0 && (
        <NoteBanner accent className="mt-2.5 text-caption leading-relaxed">
          {releases.map(r => <div key={r.label + r.x}><strong>{r.label}</strong> · {r.date}: {r.note}</div>)}
        </NoteBanner>
      )}
      {legend && <div className="mt-1.5 text-caption text-muted-foreground">{legend}</div>}
    </figure>
  );
}
