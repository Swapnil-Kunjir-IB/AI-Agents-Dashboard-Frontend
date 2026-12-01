import { useState } from 'react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';

export interface ChipOption { value: string; label: string; hint?: string }

interface ChipMenuProps {
  /** Shown before the value ("Assistant: Cristal"). Empty = value only ("Last 30 days"). */
  label?: string;
  value: string;
  options: ChipOption[];
  onChange: (value: string) => void;
  align?: 'start' | 'end';
}

/** A rounded filter chip that opens a short list of choices. */
export function ChipMenu({ label, value, options, onChange, align = 'start' }: ChipMenuProps) {
  const [open, setOpen] = useState(false);
  const current = options.find(o => o.value === value);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button type="button" className={chipClass({ on: open })}>
          {label && <span>{label}:</span>}<b className="font-semibold">{current?.label.replace(/ · .*$/, '') ?? value}</b> ▾
        </button>
      </PopoverTrigger>
      <PopoverContent align={align} className="max-h-80 w-auto min-w-52 overflow-auto p-1">
        <div role="listbox" aria-label={label || 'Choose'}>
          {options.map(o => (
            <button
              key={o.value} type="button" role="option" aria-selected={o.value === value}
              onClick={() => { onChange(o.value); setOpen(false); }}
              className="flex w-full cursor-pointer justify-between gap-4 rounded-md px-2.5 py-2 text-left text-small whitespace-nowrap hover:bg-accent aria-selected:bg-muted aria-selected:font-semibold"
            >
              <span>{o.label}</span>{o.hint && <span className="font-normal text-muted-foreground">{o.hint}</span>}
            </button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}

/** Shared chip look: plain, "on" (open), dashed "add", soft "remove". */
export function chipClass({ on, variant = 'plain', className }: { on?: boolean; variant?: 'plain' | 'add' | 'remove' | 'static'; className?: string } = {}) {
  return cn(
    'inline-flex h-8 items-center gap-1 whitespace-nowrap rounded-full border border-input bg-card px-3 text-body outline-none',
    'focus-visible:ring-2 focus-visible:ring-ring',
    variant !== 'static' && 'cursor-pointer hover:bg-accent',
    variant === 'add' && 'border-dashed bg-transparent text-muted-foreground',
    variant === 'remove' && 'border-muted bg-muted text-small',
    variant === 'static' && 'cursor-default text-muted-foreground',
    on && 'border-regular',
    className,
  );
}
