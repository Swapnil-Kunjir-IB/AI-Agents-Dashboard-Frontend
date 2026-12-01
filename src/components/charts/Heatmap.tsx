import { chartColors } from '@/theme/chartColors';

interface HeatmapProps {
  rows: { label: string; cells: number[] }[];
  max: number;
  /** Column headers, e.g. hours "00".."23"; empty strings are left blank. */
  columns: string[];
  /** Tooltip / accessible text for one cell. */
  describe: (rowLabel: string, col: number, value: number) => string;
  compact?: boolean;
}

/** Grid of counts, darker = more. Built as a table so screen readers can read it. */
export function Heatmap({ rows, max, columns, describe, compact }: HeatmapProps) {
  const shade = (v: number) => (v ? `color-mix(in srgb, ${chartColors.cristal} ${Math.round(15 + 85 * (v / max))}%, transparent)` : chartColors.weekend);
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-separate [border-spacing:2px] text-caption">
        <thead>
          <tr>
            <th scope="col"><span className="sr-only">Row</span></th>
            {columns.map((c, i) => <th key={i} scope="col" className="font-normal text-muted-foreground">{c}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map(r => (
            <tr key={r.label}>
              <th scope="row" className="pr-2 text-left font-normal whitespace-nowrap text-body">{r.label}</th>
              {r.cells.map((v, i) => (
                <td key={i} title={describe(r.label, i, v)} aria-label={describe(r.label, i, v)}
                  className={'min-w-6 rounded-sm text-center ' + (compact ? 'py-0.5' : 'py-1.5') + (v / max > 0.5 ? ' text-primary-foreground' : ' text-strong')}
                  style={{ background: shade(v) }}>
                  {v || ''}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
