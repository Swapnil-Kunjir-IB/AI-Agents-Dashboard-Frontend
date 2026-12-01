import type { ReactNode } from 'react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';

/**
 * A figure's name with a dotted underline; selecting it shows the plain-English definition.
 * Click (not hover) so it works on touch. Without a definition it renders as plain text.
 */
export function Definition({ label, children, className }: { label: string; children?: ReactNode; className?: string }) {
  if (!children) return <span className={className}>{label}</span>;
  return (
    <Popover>
      <PopoverTrigger
        aria-label={label + ': what does this mean?'}
        className={cn('cursor-help border-b border-dotted border-disabled text-left outline-none focus-visible:ring-2 focus-visible:ring-ring', className)}
      >
        {label}
      </PopoverTrigger>
      <PopoverContent align="start" className="w-[300px] border-primary bg-primary text-caption leading-relaxed text-primary-foreground">{children}</PopoverContent>
    </Popover>
  );
}
