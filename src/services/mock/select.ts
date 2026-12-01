import { dayFromIso } from '@/lib/dates';
import type { DashboardQuery, Turn } from '@/models';
import { sampleTurns } from './sampleData';

/** Global filters applied the way the backend will apply them in SQL. */
export function selectTurns(q: Pick<DashboardQuery, 'assistant' | 'channel' | 'person' | 'type' | 'result'>, from: string, to: string): Turn[] {
  const a = dayFromIso(from), b = dayFromIso(to);
  if (a == null || b == null) return [];
  const person = q.person.toLowerCase();
  return sampleTurns().filter(r =>
    r.day >= a && r.day <= b &&
    r.assistant === q.assistant &&
    (q.channel === 'all' || r.channel === q.channel) &&
    (!person || (r.person + ' ' + r.email).toLowerCase().includes(person)) &&
    (q.type === 'all' || r.type === q.type) &&
    (q.result === 'all' || (q.result === 'ok') === r.ok));
}
