import { Label } from '@/components/ui/label';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';

interface SegmentedControlProps<T extends string> {
  label?: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}

/** One-of-several switch (View by Dates | Versions, Summary | Full detail). Always keeps one option selected. */
export function SegmentedControl<T extends string>({ label, value, options, onChange }: SegmentedControlProps<T>) {
  return (
    <div>
      {label && <Label asChild><span>{label}</span></Label>}
      <ToggleGroup type="single" value={value} aria-label={label} onValueChange={v => v && onChange(v as T)}>
        {options.map(o => <ToggleGroupItem key={o.value} value={o.value}>{o.label}</ToggleGroupItem>)}
      </ToggleGroup>
    </div>
  );
}
