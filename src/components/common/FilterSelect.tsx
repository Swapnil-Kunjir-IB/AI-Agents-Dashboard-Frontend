import { useId } from 'react';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cn } from '@/lib/utils';

export interface SelectOption { value: string; label: string; disabled?: boolean }

interface FilterSelectProps {
  label?: string;
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  className?: string;
  'aria-label'?: string;
}

/** Labelled dropdown used by every filter bar. */
export function FilterSelect({ label, value, options, onChange, className, ...rest }: FilterSelectProps) {
  const id = useId();
  return (
    <div className={cn('min-w-0', className)}>
      {label && <Label htmlFor={id}>{label}</Label>}
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger id={id} aria-label={rest['aria-label']}><SelectValue /></SelectTrigger>
        <SelectContent>
          {options.map(o => <SelectItem key={o.value} value={o.value} disabled={o.disabled}>{o.label}</SelectItem>)}
        </SelectContent>
      </Select>
    </div>
  );
}
