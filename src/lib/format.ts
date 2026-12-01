/** Display formats shared by every page. Keep them identical to the wireframe. */

/** 42 sec · 1 min 5 sec */
export const fmtWait = (s: number): string => (s < 60 ? Math.round(s) + ' sec' : Math.floor(s / 60) + ' min ' + Math.round(s % 60) + ' sec');
/** 87% */
export const fmtPct = (v: number): string => Math.round(v * 100) + '%';
/** $0.037 below 10 cents, $1.24 above */
export const fmtMoney = (v: number): string => '$' + (v < 0.1 ? v.toFixed(3) : v.toFixed(2));
export const fmtInt = (v: number): string => Math.round(v).toLocaleString('en-GB');
export const plural = (n: number, one: string, many = one + 's'): string => n + ' ' + (n === 1 ? one : many);

export const avg = (a: number[]): number => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
export const median = (a: number[]): number => {
  if (!a.length) return 0;
  const b = a.slice().sort((x, y) => x - y), m = Math.floor(b.length / 2);
  return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2;
};
export const share = (a: number, b: number): number | null => (b ? a / b : null);

/** "26 Nov, 14:10" from an ISO timestamp, in UTC (the business time zone for now). */
export const fmtWhen = (iso: string): string => {
  const d = new Date(iso);
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' }) + ', ' +
    d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' });
};
/** "12.3 s" */
export const fmtSec = (s: number): string => Math.round(s * 10) / 10 + ' s';
