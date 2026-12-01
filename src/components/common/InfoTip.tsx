import type { ReactNode } from 'react';
import { InfoIcon } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

/** The ⓘ next to a figure: opens its plain-English definition. Click (not hover) so it works on touch. */
export function InfoTip({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Popover>
      <PopoverTrigger
        aria-label={'What does ' + label + ' mean?'}
        className="inline-flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground hover:text-strong focus-visible:ring-2 focus-visible:ring-ring outline-none"
      >
        <InfoIcon className="size-4" />
      </PopoverTrigger>
      <PopoverContent align="start" className="text-caption leading-relaxed text-regular">{children}</PopoverContent>
    </Popover>
  );
}
