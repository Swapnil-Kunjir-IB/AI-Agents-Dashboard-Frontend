/**
 * Sample data, identical to the clickable wireframe: 1 Oct – 26 Nov 2026, generated from a fixed seed
 * so every number is repeatable. Kept in memory only. Delete this folder once the backend is live.
 */
import { dayOf, isoOf, weekdayMon } from '@/lib/dates';
import { ERR, type CatalogTable, type Release, type Turn } from '@/models';

/** Day 0 of the wireframe = 31 Oct 2026, so wireframe day n = n Nov 2026. */
const BASE = dayOf(new Date(2026, 9, 31));
const D = (n: number) => BASE + n;

const PEOPLE = ['Priya N.', 'Daniel K.', 'Aiko T.', 'Marcus L.', 'Sofia R.', 'Kenji M.', 'Hannah W.', 'Omar S.', 'Lena B.', 'Ravi P.', 'Chloe D.', 'Tom H.', 'Yuki A.', 'Grace O.'];
const emailOf = (name: string) => name.toLowerCase().replace(/[^a-z]/g, '') + '@example.com';

const COMPANY_QUESTIONS: [string, string][] = [
  ['How many orders were placed last quarter?', 'Orders'], ['Who are our top 10 customers by order value?', 'Customers'],
  ['Which month had the highest number of orders?', 'Orders'], ['What is the average order value by priority?', 'Orders'],
  ['How many customers are in each market segment?', 'Customers'], ['Which nation has the most customers?', 'Nations'],
  ['What is the average discount on line items?', 'Line items'], ['Show revenue by product line', 'Line items'],
  ['Which orders shipped late this month?', 'Orders'], ['Which customers placed no orders this year?', 'Customers'],
  ['Show exposure by counterparty', 'Exposure'], ['Aggregate exposure by year', 'Exposure'],
  ['Largest exposure changes this week', 'Exposure'], ['Exposure as of the prior month end', 'Exposure'],
];
const GENERAL_QUESTIONS = ['Put that in a chart', 'Create a PowerPoint with this chart', 'Draft an email with these numbers', 'Convert these totals to euros', 'Summarise this in three bullets'];
const CRISTAL_ERRORS: [string, number][] = [[ERR.CRISTAL, 0.4], [ERR.DENIED, 0.2], [ERR.DOWN, 0.15], [ERR.TIMEOUT, 0.15], [ERR.TRACE, 0.1]];

function generate(): Turn[] {
  let seed = 11;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const out: Turn[] = [];
  let conv = 0;
  for (let d = -30; d <= 26; d++) {
    const weekend = weekdayMon(D(d)) >= 5, age = d + 30;
    const nc = weekend ? (rnd() < 0.4 ? 1 : 0) : Math.max(1, Math.round(2 + age / 56 * 6 + (rnd() - 0.5) * 2));
    const pool = Math.min(PEOPLE.length, 4 + Math.floor(age / 5));
    for (let c = 0; c < nc; c++) {
      conv++;
      const cid = 'C' + String(conv).padStart(3, '0');
      const person = PEOPLE[Math.floor(Math.pow(rnd(), 1.7) * pool)], channel = rnd() < 0.7 ? 'Teams' : 'Copilot (web)';
      let hh = 8 + Math.floor(rnd() * 10), mm = Math.floor(rnd() * 50);
      if (conv % 9 === 0) hh = [7, 19, 20, 6, 21][conv % 5];
      const nq = 1 + (rnd() < 0.45 ? 1 : 0) + (rnd() < 0.2 ? 1 : 0);
      for (let k = 0; k < nq; k++) {
        const isC = k === 0 || rnd() < 0.55;
        const qc = COMPANY_QUESTIONS[Math.floor(rnd() * COMPANY_QUESTIONS.length)], qg = GENERAL_QUESTIONS[Math.floor(rnd() * GENERAL_QUESTIONS.length)];
        const ok = !(isC ? rnd() < 0.04 : rnd() < 0.02), steps = isC ? 2 + Math.floor(rnd() * 3) : 1, rated = rnd() < 0.7;
        const v14 = d >= 18 && isC ? -5 : 0;
        const wait = v14 + (weekend
          ? (isC ? 26 + rnd() * 8 - age * 0.08 : 10 + rnd() * 8)
          : (isC ? 36 + rnd() * 14 + (rnd() < 0.07 ? 25 : 0) - age * 0.1 : 12 + rnd() * 16 + (qg.includes('PowerPoint') ? 30 : 0)));
        // Draw random numbers in exactly the wireframe's order (cost, scores, feedback, error, "can't help"),
        // so the same seed gives the same sample questions and the numbers match the wireframe.
        const cost = isC ? Math.round((steps * 0.0048 + rnd() * 0.004) * 10000) / 10000 : 0;
        const sc = (o: number) => Math.min(0.99, Math.round((0.72 + o + rnd() * 0.25 + age * 0.0012 - (rnd() < 0.05 ? 0.2 : 0)) * 100) / 100);
        const scored = isC && ok;
        const corr = scored ? sc(0.03) : null, comp = scored ? sc(-0.06) : null, grnd = scored ? sc(-0.01) : null;
        const happy: 0 | 1 | null = rated ? (ok && rnd() < 0.88 ? 1 : 0) : null;
        let err: string = '';
        if (!ok) {
          if (!isC) err = ERR.COPILOT;
          else { const x = rnd(); let acc = 0; err = ERR.CRISTAL; for (const [e, p] of CRISTAL_ERRORS) { acc += p; if (x < acc) { err = e; break; } } }
        }
        const cant = ok && isC && rnd() < 0.05;
        out.push({
          id: out.length, day: D(d), time: String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0'),
          person, email: emailOf(person), channel, assistant: 'Cristal', model: 'Standard', conv: cid,
          q: isC ? qc[0] : qg, type: isC ? 'C' : 'G', area: isC ? qc[1] : '—', wait: Math.max(6, Math.round(wait)), ok, steps,
          cost, corr, comp, grnd, happy, err, cant,
        });
        mm += 1 + Math.floor(rnd() * 3);
      }
    }
  }
  // Two forced disruptions so the Issues list has something to show.
  const tm = (r: Turn) => +r.time.replace(':', '');
  const breakIt = (r: Turn, time: string, err: string) => { r.time = time; r.ok = false; r.err = err; r.corr = r.comp = r.grnd = null; r.happy = null; };
  out.filter(r => r.day === D(12) && r.type === 'C' && tm(r) >= 1000).sort((x, y) => tm(x) - tm(y)).slice(0, 4)
    .forEach((r, i) => breakIt(r, '10:' + String(5 + i * 7).padStart(2, '0'), ERR.DOWN));
  out.filter(r => r.day === D(24) && r.type === 'C' && tm(r) >= 1100 && (r.area === 'Orders' || r.area === 'Line items')).sort((x, y) => tm(x) - tm(y)).slice(0, 4)
    .forEach((r, i) => { breakIt(r, '14:' + String(10 + i * 9).padStart(2, '0'), ERR.CRISTAL); r.schema = true; });
  return out;
}

const RELEASES: Release[] = [
  { agent: 'Cristal', ver: 'v1.2', liveFrom: isoOf(D(-30)), note: 'Starting version. AI model: Llama 3.3 70B' },
  { agent: 'Cristal', ver: 'v1.3', liveFrom: isoOf(D(-12)), note: 'AI model changed from Llama 3.3 70B to Claude Sonnet 4.5, for more accurate SQL' },
  { agent: 'Cristal', ver: 'v1.4', liveFrom: isoOf(D(18)), note: 'Same AI model. Added the Exposure tables and clearer table descriptions' },
  { agent: 'Copilot agent', ver: 'v2.0', liveFrom: isoOf(D(-30)), note: 'Starting version. Copilot model: GPT-4o' },
  { agent: 'Copilot agent', ver: 'v2.1', liveFrom: isoOf(D(5)), note: 'Copilot model changed from GPT-4o to GPT-5, with new instructions for when to hand off to Cristal' },
];

const CATALOG: CatalogTable[] = (() => {
  const t: string[] = [];
  const add = (schema: string, names: string[]) => names.forEach(n => t.push(schema + '.' + n));
  add('samples.tpch', ['orders', 'customer', 'lineitem', 'nation', 'region', 'part', 'partsupp', 'supplier']);
  add('risk', ['exposure_daily', 'exposure_monthly', 'counterparty', 'limits', 'collateral', 'ratings', 'country_risk', 'sector_map', 'breaches', 'stress_results', 'pd_lgd', 'watchlist']);
  add('finance', ['gl_balances', 'pnl_daily', 'pnl_monthly', 'fx_rates', 'cost_centres', 'budgets', 'accruals', 'journal_lines', 'entities', 'calendar', 'intercompany', 'capital', 'liquidity', 'funding', 'rwa']);
  add('sales', ['pipeline', 'opportunities', 'accounts', 'contacts', 'products', 'price_list', 'quotes', 'contracts', 'renewals', 'territories', 'targets', 'activities', 'campaigns', 'leads', 'invoices']);
  return t.map((name, i) => ({ name, hoursSinceRefresh: [2, 5, 9, 14, 20, 26, 31, 50, 3, 7][i % 10] + (i % 7 === 3 ? 70 : 0) }));
})();

let cache: Turn[] | null = null;
/** All sample turns, generated once per page load. */
export const sampleTurns = () => (cache ??= generate());
export const SAMPLE_RELEASES = RELEASES;
export const SAMPLE_CATALOG = CATALOG;
export const SAMPLE_PEOPLE = PEOPLE;
export const SAMPLE_FIRST_DAY = D(-30);
/** Wireframe day number for a sample day (0 = 31 Oct 2026). */
export const wireframeDay = (day: number) => day - BASE;
export const SAMPLE_LAST_DAY = D(26);
