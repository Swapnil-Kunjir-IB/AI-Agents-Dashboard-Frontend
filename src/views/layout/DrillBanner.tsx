import { XIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { NoteBanner } from '@/components/common';
import { useDrillBannerVM } from '@/viewmodels/useDrillBannerVM';

/** Shows where the user came from after selecting a chart bar, with a way back. */
export function DrillBanner({ page }: { page: 'operations' | 'explorer' }) {
  const vm = useDrillBannerVM(page);
  if (!vm.visible) return null;
  return (
    <NoteBanner className="mb-3 flex flex-wrap items-center gap-2.5">
      <span>{vm.text}</span>
      <Button variant="outline" size="xs" onClick={vm.back}>{vm.backLabel}</Button>
      <Button variant="outline" size="xs" onClick={vm.clear}>Clear<XIcon className="size-3" /></Button>
    </NoteBanner>
  );
}
