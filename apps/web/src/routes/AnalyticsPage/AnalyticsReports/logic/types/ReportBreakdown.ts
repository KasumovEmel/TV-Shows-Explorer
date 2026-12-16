import type { GetAnalyticsReportParams } from '~/api/generated/catalog.schemas';


export type ReportBreakdown = Pick<GetAnalyticsReportParams, 'metric' | 'groupBy' | 'detail'>;
