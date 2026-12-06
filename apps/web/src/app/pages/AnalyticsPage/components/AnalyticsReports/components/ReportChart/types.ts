import type { ReportQueryOptions } from '../../types';
import type { GetAnalyticsReportParams } from '@/api/generated/catalog.schemas';


export interface ReportChartProps extends ReportQueryOptions {
  query: GetAnalyticsReportParams;
  edit?: () => void;
}
