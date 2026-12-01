import { useNavigate } from '@tanstack/react-router';
import { DEFAULT_FILTERS } from '@/models';
import { useDrillStore } from '@/stores/drillStore';

/** The "From Executive summary › …" banner on the page a drill-down leads to. */
export function useDrillBannerVM(page: 'operations' | 'explorer') {
  const focus = useDrillStore(s => (page === 'operations' ? s.opsFocus : s.explorerFocus));
  const clear = useDrillStore(s => (page === 'operations' ? s.setOpsFocus : s.setExplorerFocus));
  const navigate = useNavigate();
  return {
    visible: !!focus,
    text: focus ? `${focus.from}: ${focus.value}` : '',
    backLabel: focus?.backTo === '/operations' ? '← Back to Operations' : '← Back to Executive summary',
    back: () => { if (focus) navigate({ to: focus.backTo, search: prev => ({ ...DEFAULT_FILTERS, ...prev }) }); },
    clear: () => clear(null),
  };
}
