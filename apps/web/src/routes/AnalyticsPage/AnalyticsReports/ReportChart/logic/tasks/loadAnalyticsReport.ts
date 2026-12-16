import { getAnalyticsReport } from '~/api/generated/catalog';
import type { LoadReportOptions } from '../types/ReportQuery';


export function loadAnalyticsReport({ query, signal }: LoadReportOptions) {
  return getAnalyticsReport(query, { signal });
}
