import { Label } from '@/components/ui/label';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';

interface SegmentedControlProps<T extends string> {
  label?: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
  size?: 'default' | 'sm';
}

/** One-of-several switch (Day | Week, Users | Conversations | Questions). The label is for screen readers. Always keeps one option selected. */
export function SegmentedControl<T extends string>({ label, value, options, onChange, size = 'default' }: SegmentedControlProps<T>) {
  return (
    <div>
      {label && <Label asChild className="sr-only"><span>{label}</span></Label>}
      <ToggleGroup type="single" value={value} aria-label={label} onValueChange={v => v && onChange(v as T)}>
        {options.map(o => <ToggleGroupItem key={o.value} value={o.value} className={size === 'sm' ? 'h-[26px] px-2.5 text-caption' : undefined}>{o.label}</ToggleGroupItem>)}
      </ToggleGroup>
    </div>
  );
}
