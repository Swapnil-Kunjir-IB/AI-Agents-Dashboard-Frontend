/** Reference data the backend serves once per session: filter options, releases, data bounds. */

export interface Release {
  agent: 'Cristal' | 'Copilot agent';
  ver: string;
  /** First day the version was live, ISO date (YYYY-MM-DD). */
  liveFrom: string;
  /** Visible note shown under charts and in Release history. */
  note: string;
}

export interface CatalogTable {
  name: string;
  /** Hours since last refresh (Unity Catalog last_altered). */
  hoursSinceRefresh: number;
}

export interface AssistantOption {
  value: string;
  label: string;
  /** false = shown but not selectable yet (EWI). */
  available: boolean;
}

export interface FilterOptions {
  assistants: AssistantOption[];
  /** Distinct `channel` values. */
  channels: string[];
  /** Distinct user names, for type-ahead. */
  people: string[];
  releases: Release[];
  /** First and last day with data, ISO dates. Last day = today for live data. */
  firstDate: string;
  lastDate: string;
}
