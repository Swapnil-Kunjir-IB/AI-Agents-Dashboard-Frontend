/**
 * Formulas the backend will own, mirrored here so the sample data gives the same numbers as the wireframe.
 * Delete with the rest of services/mock once the backend is live.
 */
import { ERR, THRESHOLDS, TOOLS, type Turn } from '@/models';

/** A failure is any unanswered question except access denied (that is the access rules working). */
export const isFail = (r: Turn): boolean => !r.ok && r.err !== ERR.DENIED;
export const isDenied = (r: Turn): boolean => r.err === ERR.DENIED;

// ---------- answer quality ----------
/** Trust score = weighted accuracy, groundedness and completeness. */
export const TRUST_WEIGHTS = { corr: 0.4, grnd: 0.4, comp: 0.2 };
export const trustOf = (r: Turn): number =>
  (r.corr ?? 0) * TRUST_WEIGHTS.corr + (r.grnd ?? 0) * TRUST_WEIGHTS.grnd + (r.comp ?? 0) * TRUST_WEIGHTS.comp;
/** Lowest of the three check scores. */
export const scoreOf = (r: Turn): number | null => (r.corr == null ? null : Math.min(r.corr, r.comp ?? 1, r.grnd ?? 1));
export const reasonOf = (r: Turn, t = THRESHOLDS.quality): string => {
  if (r.corr != null) {
    const m = Math.min(r.corr, r.comp ?? 1, r.grnd ?? 1);
    if (m < t) return m === r.corr ? 'Wrong figures or facts' : m === r.comp ? 'Incomplete answers' : 'Statements not supported by the data';
  }
  return r.happy === 0 ? 'Thumbs-down from users' : '';
};

// ---------- which tool Copilot used ----------
export const toolOf = (r: Turn): string =>
  r.type === 'C' ? TOOLS[0] : /PowerPoint/.test(r.q) ? TOOLS[2] : /email/i.test(r.q) ? TOOLS[1] : /Summarise/.test(r.q) ? TOOLS[3] : TOOLS[4];

// ---------- cost model (USD) ----------
export const COST = {
  /** Cristal serving endpoint, per day it is up. */
  hostPerDay: 0.06,
  /** SQL warehouse, per Cristal query. */
  sqlPerQuery: 0.003,
  /** Copilot Studio: USD per Copilot Credit, credits per generative answer and per agent action. */
  usdPerCredit: 0.01,
  creditsPerAnswer: 2,
  creditsPerAction: 5,
  /** Default USD per DBU used for Cristal model cost. */
  defaultRate: 0.07,
};
/** Agent actions: the Cristal call, or another agent for general questions that need one. */
const actionsOf = (r: Turn): number => (r.type === 'C' || !/euro|convert|chart/i.test(r.q) ? 1 : 0);
export const copilotCredits = (r: Turn): number => COST.creditsPerAnswer + COST.creditsPerAction * actionsOf(r);
export const copilotCost = (r: Turn): number => copilotCredits(r) * COST.usdPerCredit;
export const cristalCost = (r: Turn, rateFactor = 1): number => r.cost * rateFactor + (r.type === 'C' ? COST.sqlPerQuery : 0);
export const spendOf = (rows: Turn[], days: number, rateFactor = 1): number =>
  rows.reduce((x, r) => x + copilotCost(r) + cristalCost(r, rateFactor), 0) + COST.hostPerDay * days;

