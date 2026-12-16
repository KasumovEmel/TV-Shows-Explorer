import type {
  GetAnalyticsReport200,
  GetAnalyticsReportParams,
} from '~/api/generated/catalog.schemas';
import type { SessionAccess } from '~/domains/auth/features/session';


export interface LoadReportOptions {
  query: GetAnalyticsReportParams;
  signal: AbortSignal;
}

export type ReportQueryOptions = LoadReportOptions & SessionAccess;

export interface ReportResponse {
  query: GetAnalyticsReportParams;
  data?: GetAnalyticsReport200;
  isFailed?: boolean;
}
