/**
 * Labels and definitions the UI shows. Formulas (trust score, cost, failure rules) live in the backend;
 * the sample-data service mirrors them in services/mock/rules.ts.
 */

export const ERR = {
  CRISTAL: 'Cristal couldn’t get the data',
  DENIED: 'No permission to see the data',
  DOWN: 'Service unavailable',
  TIMEOUT: 'Took too long and timed out',
  COPILOT: 'Copilot error (before reaching Cristal)',
  TRACE: 'Not traceable (incomplete logs)',
} as const;
export type FailureCause = (typeof ERR)[keyof typeof ERR];

export const ERR_SHORT: Record<FailureCause, string> = {
  [ERR.CRISTAL]: 'Cristal error',
  [ERR.DENIED]: 'Access denied',
  [ERR.DOWN]: 'Service down',
  [ERR.TIMEOUT]: 'Timed out',
  [ERR.COPILOT]: 'Copilot error',
  [ERR.TRACE]: 'No trace',
};

export const ERR_DEF: Record<FailureCause, string> = {
  [ERR.CRISTAL]: 'Cristal ran but its data query or tool step failed.',
  [ERR.DENIED]: 'The person asked for data they are not authorised to see, so access was blocked.',
  [ERR.DOWN]: 'Cristal or the data platform could not be reached at all.',
  [ERR.TIMEOUT]: 'No answer came back within the time limit.',
  [ERR.COPILOT]: 'Copilot failed on its own side, before or without calling Cristal.',
  [ERR.TRACE]: 'The logs are incomplete, so the cause cannot be confirmed.',
};

export const TOOLS = ['Cristal (company data)', 'Work IQ', 'PowerPoint agent', 'Word agent', 'No tool (Copilot answered directly)'] as const;

/** Thresholds shown in labels. Real values come from the backend config table later. */
export const THRESHOLDS = {
  slowSeconds: 60,
  quality: 0.7,
  regularDaysPerWeek: 2,
};
