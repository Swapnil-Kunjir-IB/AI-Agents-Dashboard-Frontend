import { toast } from 'sonner';
import { dayFromIso, dayLabel } from '@/lib/dates';
import { defaultCustomRange, FILTER_LABELS, releasesOf, VERSION_VIEW_ENABLED, type Filters, type Period } from '@/models';
import { useUiStore } from '@/stores/uiStore';
import { useGlobalFilters } from './useGlobalFilters';
import { useOverview } from './useOverview';

export interface ChipVM { key: keyof Filters; label: string; remove: () => void }
export interface OptionVM { value: string; label: string; disabled?: boolean }

const toOptions = (rec: Record<string, string>): OptionVM[] => Object.entries(rec).map(([value, label]) => ({ value, label }));

/** Everything the global filter bar shows and does. The view only renders this. */
export function useFilterBarVM() {
  const { filters: f, setFilters, reset, options, window: w } = useGlobalFilters();
  const overview = useOverview();
  const moreOpen = useUiStore(s => s.moreFiltersOpen);
  const toggleMore = useUiStore(s => s.toggleMoreFilters);
  const setMoreOpen = useUiStore(s => s.setMoreFiltersOpen);

  const chips: ChipVM[] = [];
  const chip = (key: keyof Filters, label: string) => chips.push({ key, label, remove: () => setFilters({ [key]: undefined } as Partial<Filters>) });
  if (f.channel !== 'all') chip('channel', FILTER_LABELS.channel[f.channel] ?? f.channel);
  if (f.person) chip('person', 'Person: ' + f.person);
  if (f.type !== 'all') chip('type', FILTER_LABELS.type[f.type]);
  if (f.result !== 'all') chip('result', FILTER_LABELS.result[f.result]);

  const versions = options ? releasesOf(options.releases, f.agent) : [];
  const firstDay = options ? dayFromIso(options.firstDate)! : 0;
  const counts = overview.data?.current;

  return {
    ready: !!options && !!w,
    filters: f,
    window: w,

    assistantOptions: (options?.assistants ?? []).map<OptionVM>(a => ({ value: a.value, label: a.available ? a.label : a.label + ' · coming later' })),
    setAssistant: (v: string) => {
      const a = options?.assistants.find(x => x.value === v);
      if (a && !a.available) toast(a.label + ' has its own measures and will be added later');
      else setFilters({ assistant: v });
    },

    /** Whether the Dates | Versions switch is shown (off until release data exists). */
    canViewByVersion: VERSION_VIEW_ENABLED,
    setView: (v: Filters['view']) => setFilters({ view: v }),

    periodOptions: toOptions(FILTER_LABELS.period),
    setPeriod: (v: string) =>
      setFilters(v === 'custom' && !f.from && options ? { period: v as Period, ...defaultCustomRange(options) } : { period: v as Period }),
    customFrom: f.from, customTo: f.to,
    setCustomFrom: (v: string) => setFilters({ from: v }),
    setCustomTo: (v: string) => setFilters({ to: v }),
    dateMin: options?.firstDate ?? '', dateMax: options?.lastDate ?? '',

    agentOptions: [{ value: 'Cristal', label: 'Cristal' }, { value: 'Copilot agent', label: 'Copilot agent' }] as OptionVM[],
    setAgent: (v: string) => setFilters({ agent: v as Filters['agent'], ver: '', vcmp: '' }),
    versionOptions: versions.slice().reverse().map<OptionVM>((r, i) => ({
      value: r.ver, label: r.ver + (i === 0 ? ' · current' : '') + ' (from ' + dayLabel(Math.max(firstDay, dayFromIso(r.liveFrom)!)) + ')',
    })),
    setVersion: (v: string) => setFilters({ ver: v, vcmp: '' }),
    compareOptions: versions.slice().reverse().filter(r => r.ver !== w?.selVer).map<OptionVM>(r => ({ value: r.ver, label: r.ver }))
      .concat([{ value: 'none', label: 'No comparison' }]),
    setCompare: (v: string) => setFilters({ vcmp: v }),

    moreOpen, toggleMore,
    moreLabel: moreOpen ? 'Fewer filters' : 'More filters' + (chips.length ? ` (${chips.length})` : ''),
    person: f.person,
    setPerson: (v: string) => setFilters({ person: v }),
    personSuggestions: f.person ? (options?.people ?? []).filter(p => p.toLowerCase().includes(f.person.toLowerCase()) && p !== f.person) : [],
    channelOptions: [{ value: 'all', label: FILTER_LABELS.channel.all }].concat((options?.channels ?? []).map(c => ({ value: c, label: FILTER_LABELS.channel[c] ?? c }))),
    setChannel: (v: string) => setFilters({ channel: v }),
    typeOptions: toOptions(FILTER_LABELS.type),
    setType: (v: string) => setFilters({ type: v as Filters['type'] }),
    resultOptions: toOptions(FILTER_LABELS.result),
    setResult: (v: string) => setFilters({ result: v as Filters['result'] }),

    chips,
    reset: () => { reset(); setMoreOpen(false); },
    countLine: counts ? `${counts.questions} questions · ${counts.conversations} conversations` : 'Loading…',
    customDaysLine: w ? `${w.days} ${w.days === 1 ? 'day' : 'days'} selected · compared with the ${w.days} ${w.days === 1 ? 'day' : 'days'} before` : '',
  };
}
