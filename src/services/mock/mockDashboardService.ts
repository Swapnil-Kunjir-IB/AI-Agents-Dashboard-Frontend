/**
 * Answers DashboardService calls from in-memory sample data, with a short delay so loading states show.
 * Same response shapes as the backend. No local server, no browser storage.
 */
import { isoOf } from '@/lib/dates';
import type { ApiResponse, DashboardQuery, Freshness, OpsSectionName, OpsSectionParams, OpsSections, OverviewCounts, Turn } from '@/models';
import type { DashboardService } from '../dashboardService';
import { conversationDetail, conversationList, turnFlow } from './explorerMock';
import { execAdoption, execCost, execExperience, execQuality, execReliability, execSummary } from './executiveMock';
import { issueCounts, issueList } from './operationsMock';
import * as ops from './opsSectionsMock';
import { isFail } from './rules';
import { opsSummary } from './opsSummaryMock';
import { SAMPLE_FIRST_DAY, SAMPLE_LAST_DAY, SAMPLE_PEOPLE, SAMPLE_RELEASES } from './sampleData';
import { selectTurns } from './select';

const LATENCY_MS = 150;

/** The sample data never changes, so its version is fixed. */
const FRESHNESS: Freshness = {
  dataVersion: 'sample-' + isoOf(SAMPLE_LAST_DAY) + 'T13:00Z',
  dataThrough: isoOf(SAMPLE_LAST_DAY) + 'T12:55:00Z',
  /** Sample data looks like it was loaded 33 minutes before the page opened, as in the design. */
  lastLoadedAt: new Date(Date.now() - 33 * 60000).toISOString(),
  status: 'ok',
};

const later = <T,>(value: T): Promise<T> => new Promise(resolve => setTimeout(() => resolve(value), LATENCY_MS));
/** Not found → rejected promise, like a 404 from the backend. */
const answerOrNotFound = <T,>(build: () => T | null, what: string): Promise<ApiResponse<T>> =>
  later(build()).then(data => {
    if (data == null) throw new Error(what + ' not found');
    return { data, meta: { dataVersion: FRESHNESS.dataVersion, dataThrough: FRESHNESS.dataThrough, generatedAt: new Date().toISOString() } };
  });

const answer = <T,>(build: () => T): Promise<ApiResponse<T>> =>
  later({ data: build(), meta: { dataVersion: FRESHNESS.dataVersion, dataThrough: FRESHNESS.dataThrough, generatedAt: new Date().toISOString() } });

function opsSection<K extends OpsSectionName>(name: K, q: DashboardQuery, p: OpsSectionParams): OpsSections[K] {
  const g = p.granularity ?? 'day';
  const build: { [N in OpsSectionName]: () => OpsSections[N] } = {
    'early-warnings': () => ops.opsEarlyWarnings(q, g),
    performance: () => ops.opsPerformance(q, g),
    failures: () => ops.opsFailures(q, g),
    'sql-health': () => ops.opsSqlHealth(q),
    'quality-checks': () => ops.opsQualityChecks(q),
    consumption: () => ops.opsConsumption(q, g),
    usage: () => ops.opsUsage(q, p.rows ?? 'weekday'),
    'data-freshness': () => ops.opsDataFreshness(q),
    telemetry: () => ops.opsTelemetry(q, g),
    releases: () => ops.opsReleases(q),
  };
  return build[name]();
}

const counts = (rows: Turn[]): OverviewCounts => ({
  questions: rows.length,
  conversations: new Set(rows.map(r => r.conv)).size,
  activeUsers: new Set(rows.map(r => r.person)).size,
  failed: rows.filter(isFail).length,
});

export const mockDashboardService: DashboardService = {
  getFreshness: () => later(FRESHNESS),

  getFilterOptions: () => answer(() => ({
    assistants: [{ value: 'Cristal', label: 'Cristal', available: true }, { value: 'EWI', label: 'EWI', available: false }],
    channels: ['Teams', 'Copilot (web)'],
    people: SAMPLE_PEOPLE.slice().sort(),
    releases: SAMPLE_RELEASES,
    firstDate: isoOf(SAMPLE_FIRST_DAY),
    lastDate: isoOf(SAMPLE_LAST_DAY),
  })),

  getOverview: q => answer(() => ({
    current: counts(selectTurns(q, q.from, q.to)),
    previous: q.prevFrom && q.prevTo ? counts(selectTurns(q, q.prevFrom, q.prevTo)) : null,
  })),

  getExecSummary: q => answer(() => execSummary(q)),
  getExecAdoption: (q, p) => answer(() => execAdoption(q, p)),
  getExecQuality: q => answer(() => execQuality(q)),
  getExecExperience: (q, p) => answer(() => execExperience(q, p)),
  getExecReliability: (q, p) => answer(() => execReliability(q, p)),
  getExecCost: (q, p) => answer(() => execCost(q, p)),
  getOpsSummary: q => answer(() => opsSummary(q)),
  getIssueCounts: q => answer(() => issueCounts(q)),
  getIssueList: (q, box, p) => answer(() => issueList(q, box, p)),
  getOpsSection: (name, q, p) => answer(() => opsSection(name, q, p)),
  getConversations: (q, p) => answer(() => conversationList(q, p)),
  getConversation: id => answerOrNotFound(() => conversationDetail(id), 'Conversation'),
  getTurnFlow: turnId => answerOrNotFound(() => turnFlow(turnId), 'Trace'),
};
