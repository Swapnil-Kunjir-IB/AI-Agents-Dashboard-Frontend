import { toast } from 'sonner';
import { dayFromIso, dayLabel, dayLabelYear, isoOf } from '@/lib/dates';
import { DEFAULT_FILTERS, defaultCustomRange, FILTER_LABELS, releasesOf, type Filters, type Period } from '@/models';
import { useGlobalFilters } from './useGlobalFilters';
import { useOverview } from './useOverview';

export interface ChipVM { key: keyof Filters; label: string; remove: () => void }
export interface OptionVM { value: string; label: string; hint?: string; disabled?: boolean }

const toOptions = (rec: Record<string, string>): OptionVM[] => Object.entries(rec).map(([value, label]) => ({ value, label }));

/** Everything the global filter bar shows and does. The view only renders this. */
export function useFilterBarVM() {
  const { filters: f, setFilters, reset, options, window: w } = useGlobalFilters();
  const overview = useOverview();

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

    assistantOptions: (options?.assistants ?? []).map<OptionVM>(a => ({ value: a.value, label: a.label, hint: a.available ? undefined : 'coming later' })),
    setAssistant: (v: string) => {
      const a = options?.assistants.find(x => x.value === v);
      if (a && !a.available) toast(a.label + ' has its own measures and will be added later');
      else setFilters({ assistant: v });
    },

    viewOptions: [{ value: 'dates', label: 'Dates' }, { value: 'versions', label: 'Versions' }] as OptionVM[],
    setView: (v: Filters['view']) => setFilters({ view: v }),

    periodOptions: toOptions(FILTER_LABELS.period),
    setPeriod: (v: string) =>
      setFilters(v === 'custom' && !f.from && options ? { period: v as Period, ...defaultCustomRange(options) } : { period: v as Period }),
    customFrom: f.from, customTo: f.to,
    setCustomFrom: (v: string) => setFilters({ from: v }),
    setCustomTo: (v: string) => setFilters({ to: v }),
    dayOptions: options
      ? Array.from({ length: dayFromIso(options.lastDate)! - firstDay + 1 }, (_, i) => ({ value: isoOf(firstDay + i), label: dayLabelYear(firstDay + i) }))
      : [] as OptionVM[],

    agentOptions: [{ value: 'Cristal', label: 'Cristal' }, { value: 'Copilot agent', label: 'Copilot agent' }] as OptionVM[],
    setAgent: (v: string) => setFilters({ agent: v as Filters['agent'], ver: '', vcmp: '' }),
    versionOptions: versions.slice().reverse().map<OptionVM>((r, i) => ({
      value: r.ver, label: r.ver + (i === 0 ? ' · current' : ''), hint: 'from ' + dayLabel(Math.max(firstDay, dayFromIso(r.liveFrom)!)),
    })),
    setVersion: (v: string) => setFilters({ ver: v, vcmp: '' }),
    compareOptions: versions.slice().reverse().filter(r => r.ver !== w?.selVer).map<OptionVM>(r => ({ value: r.ver, label: r.ver }))
      .concat([{ value: 'none', label: 'No comparison' }]),
    setCompare: (v: string) => setFilters({ vcmp: v }),

    person: f.person,
    setPerson: (v: string) => setFilters({ person: v }),
    personSuggestions: f.person ? (options?.people ?? []).filter(p => p.toLowerCase().includes(f.person.toLowerCase()) && p !== f.person) : [],
    channelOptions: [{ value: 'all', label: FILTER_LABELS.channel.all }].concat((options?.channels ?? []).map(c => ({ value: c, label: c === 'Teams' ? 'Microsoft Teams' : c }))),
    setChannel: (v: string) => setFilters({ channel: v }),
    typeOptions: [{ value: 'all', label: 'All' }, { value: 'C', label: 'Needed company data' }, { value: 'G', label: 'General (charts, documents…)' }] as { value: Filters['type']; label: string }[],
    setType: (v: Filters['type']) => setFilters({ type: v as Filters['type'] }),
    resultOptions: [{ value: 'all', label: 'All' }, { value: 'ok', label: 'Answered' }, { value: 'fail', label: 'Failed' }] as { value: Filters['result']; label: string }[],
    setResult: (v: Filters['result']) => setFilters({ result: v as Filters['result'] }),

    chips,
    dirty: (Object.keys(DEFAULT_FILTERS) as (keyof Filters)[]).some(k => f[k] !== DEFAULT_FILTERS[k]),
    reset: () => { reset(); toast('All filters cleared'); },
    countLine: counts ? `${counts.questions} questions · ${counts.conversations} conversations · ${counts.activeUsers} people` : 'Loading…',
    customDaysLine: w ? `${w.days} ${w.days === 1 ? 'day' : 'days'} selected · compared with the ${w.days} ${w.days === 1 ? 'day' : 'days'} before` : '',
  };
}
