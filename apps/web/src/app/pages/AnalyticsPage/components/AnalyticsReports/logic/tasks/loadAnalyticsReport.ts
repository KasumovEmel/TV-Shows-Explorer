import { getAnalyticsReport } from '@/api/generated/catalog';
import type { LoadReportOptions } from '../../types';


export function loadAnalyticsReport({ query, signal }: LoadReportOptions) {
  return getAnalyticsReport(query, { signal });
}
