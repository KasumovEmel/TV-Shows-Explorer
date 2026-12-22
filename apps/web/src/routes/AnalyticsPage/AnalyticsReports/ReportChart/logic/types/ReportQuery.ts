import type {
  GetAnalyticsReport200,
  GetAnalyticsReportParams,
} from '~/api/generated/catalog.schemas';
import type { SessionAccess } from '~/features/session';


export interface ReportQueryOptions extends SessionAccess {
  query: GetAnalyticsReportParams;
}

export interface ReportResponse {
  query: GetAnalyticsReportParams;
  data?: GetAnalyticsReport200;
  isFailed?: boolean;
}
