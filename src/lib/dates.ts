/** Day numbers: whole days since 1 Jan 1970 in local time. Easy to compare and step through. */

const MS_DAY = 86_400_000;
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTH = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const dayOf = (d: Date): number => Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / MS_DAY);
export const dateOf = (day: number): Date => { const u = new Date(day * MS_DAY); return new Date(u.getUTCFullYear(), u.getUTCMonth(), u.getUTCDate()); };

/** "26 Nov" */
export const dayLabel = (day: number): string => { const d = dateOf(day); return d.getDate() + ' ' + MON[d.getMonth()]; };
/** "November" */
export const monthName = (day: number): string => MONTH[dateOf(day).getMonth()];
/** "Thu 26 Nov" */
export const dayLabelLong = (day: number): string => DOW[dateOf(day).getDay()] + ' ' + dayLabel(day);
/** "26 Nov 2026" */
export const dayLabelYear = (day: number): string => dayLabel(day) + ' ' + dateOf(day).getFullYear();

/** 0 = Monday … 6 = Sunday */
export const weekdayMon = (day: number): number => (dateOf(day).getDay() + 6) % 7;
export const isWeekend = (day: number): boolean => weekdayMon(day) >= 5;
export const firstOfMonth = (day: number): number => { const d = dateOf(day); return dayOf(new Date(d.getFullYear(), d.getMonth(), 1)); };
export const lastOfMonth = (day: number): number => { const d = dateOf(day); return dayOf(new Date(d.getFullYear(), d.getMonth() + 1, 0)); };

/** ISO "2026-11-26" for URLs. */
export const isoOf = (day: number): string => { const d = dateOf(day); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
export const dayFromIso = (s: string): number | null => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s); return m ? dayOf(new Date(+m[1], +m[2] - 1, +m[3])) : null; };
