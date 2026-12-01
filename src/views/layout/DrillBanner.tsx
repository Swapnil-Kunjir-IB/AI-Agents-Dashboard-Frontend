import { XIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useDrillBannerVM } from '@/viewmodels/useDrillBannerVM';

/** Shows where the user came from after selecting a chart bar, with a way back. */
export function DrillBanner({ page }: { page: 'operations' | 'explorer' }) {
  const vm = useDrillBannerVM(page);
  if (!vm.visible) return null;
  return (
    <div className="flex flex-wrap items-center gap-2.5 rounded-md bg-note-bg px-3 py-2 text-small text-note">
      <span>{vm.text}</span>
      <Button variant="outline" size="xs" onClick={vm.back}>{vm.backLabel}</Button>
      <Button variant="outline" size="xs" onClick={vm.clear}>Clear<XIcon className="size-3" /></Button>
    </div>
  );
}
