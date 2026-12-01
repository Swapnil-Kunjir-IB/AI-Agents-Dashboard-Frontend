interface PillChoiceProps<T extends string> {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}

/** A labelled row of small pills, one selected (used inside filter pop-overs). */
export function PillChoice<T extends string>({ label, value, options, onChange }: PillChoiceProps<T>) {
  return (
    <div role="group" aria-label={label}>
      <span className="mb-1 block text-caption text-muted-foreground">{label}</span>
      <div className="flex flex-wrap gap-1">
        {options.map(o => (
          <button
            key={o.value} type="button" aria-pressed={o.value === value} onClick={() => onChange(o.value)}
            className="h-7 cursor-pointer rounded-full border border-input bg-card px-2.5 text-small outline-none focus-visible:ring-2 focus-visible:ring-ring aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground"
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}
