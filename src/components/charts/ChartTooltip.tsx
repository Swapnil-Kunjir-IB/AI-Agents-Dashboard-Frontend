/** Tooltip box shared by all charts. */
export function ChartTooltipBox({ title, lines }: { title: string; lines: string[] }) {
  return (
    <div className="rounded-md bg-primary px-2.5 py-1.5 text-caption leading-relaxed text-primary-foreground shadow-menu">
      <div className="font-semibold">{title}</div>
      {lines.map(l => <div key={l}>{l}</div>)}
    </div>
  );
}
