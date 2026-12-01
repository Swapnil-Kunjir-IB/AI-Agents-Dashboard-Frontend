/**
 * Every call the UI makes for data. View-models call these through TanStack Query; nothing else fetches.
 * With VITE_API_BASE_URL set, calls go to the backend. Without it, the in-browser sample data answers
 * with the same shapes, so screens can be built before the backend exists.
 */
import type {
  AdoptionParams, AdoptionSection, ApiResponse, ConversationDetail, ConversationList, ConversationListParams, CostParams, CostSection, DashboardQuery, ExecSummary, ExperienceParams,
  ExperienceSection, FilterOptions, Freshness, IssueBox, IssueCounts, IssueList, IssueListParams, OpsSectionName, OpsSummary, OpsSectionParams,
  OpsSections, Overview, QualitySection, TurnFlow,
  ReliabilityParams, ReliabilitySection,
} from '@/models';
import { apiGet, hasBackend } from './apiClient';
import { mockDashboardService } from './mock/mockDashboardService';

export interface DashboardService {
  getFreshness(): Promise<Freshness>;
  getFilterOptions(): Promise<ApiResponse<FilterOptions>>;
  getOverview(q: DashboardQuery): Promise<ApiResponse<Overview>>;
  getExecSummary(q: DashboardQuery): Promise<ApiResponse<ExecSummary>>;
  getExecAdoption(q: DashboardQuery, p: AdoptionParams): Promise<ApiResponse<AdoptionSection>>;
  getExecQuality(q: DashboardQuery): Promise<ApiResponse<QualitySection>>;
  getExecExperience(q: DashboardQuery, p: ExperienceParams): Promise<ApiResponse<ExperienceSection>>;
  getExecReliability(q: DashboardQuery, p: ReliabilityParams): Promise<ApiResponse<ReliabilitySection>>;
  getExecCost(q: DashboardQuery, p: CostParams): Promise<ApiResponse<CostSection>>;
  getOpsSummary(q: DashboardQuery): Promise<ApiResponse<OpsSummary>>;
  getIssueCounts(q: DashboardQuery): Promise<ApiResponse<IssueCounts>>;
  getIssueList(q: DashboardQuery, box: IssueBox, p: IssueListParams): Promise<ApiResponse<IssueList>>;
  getOpsSection<K extends OpsSectionName>(name: K, q: DashboardQuery, p: OpsSectionParams): Promise<ApiResponse<OpsSections[K]>>;
  getConversations(q: DashboardQuery, p: ConversationListParams): Promise<ApiResponse<ConversationList>>;
  getConversation(id: string): Promise<ApiResponse<ConversationDetail>>;
  getTurnFlow(turnId: string): Promise<ApiResponse<TurnFlow>>;
}

const V1 = '/api/v1';
const httpDashboardService: DashboardService = {
  getFreshness: () => apiGet<Freshness>(`${V1}/freshness`),
  getFilterOptions: () => apiGet(`${V1}/meta`),
  getOverview: q => apiGet(`${V1}/overview`, q),
  getExecSummary: q => apiGet(`${V1}/executive/summary`, q),
  getExecAdoption: (q, p) => apiGet(`${V1}/executive/adoption`, { ...q, ...p }),
  getExecQuality: q => apiGet(`${V1}/executive/quality`, q),
  getExecExperience: (q, p) => apiGet(`${V1}/executive/experience`, { ...q, ...p }),
  getExecReliability: (q, p) => apiGet(`${V1}/executive/reliability`, { ...q, ...p }),
  getExecCost: (q, p) => apiGet(`${V1}/executive/cost`, { ...q, ...p }),
  getOpsSummary: q => apiGet(`${V1}/operations/summary`, q),
  getIssueCounts: q => apiGet(`${V1}/operations/issues`, q),
  getIssueList: (q, box, p) => apiGet(`${V1}/operations/issues/${box}`, { ...q, ...p }),
  getOpsSection: (name, q, p) => apiGet(`${V1}/operations/${name}`, { ...q, ...p }),
  getConversations: (q, p) => apiGet(`${V1}/explorer/conversations`, { ...q, ...p }),
  getConversation: id => apiGet(`${V1}/explorer/conversations/${encodeURIComponent(id)}`),
  getTurnFlow: turnId => apiGet(`${V1}/explorer/turns/${encodeURIComponent(turnId)}/flow`),
};

export const dashboardService: DashboardService = hasBackend ? httpDashboardService : mockDashboardService;
export const usingSampleData = !hasBackend;
