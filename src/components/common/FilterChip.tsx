import { XIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';

/** A filter that is on; selecting it removes the filter. */
export function FilterChip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <Button variant="chip" size="xs" onClick={onRemove} aria-label={'Remove filter ' + label}>
      {label}<XIcon className="size-3" />
    </Button>
  );
}
