import type { GetAnalyticsReportParams } from '../../../../generated/routes.schemas';
import type { RecordedAnalyticsEvent, StoredAnalyticsEvent } from '../../../types';


export interface ReadAnalyticsReportInput {
  query: GetAnalyticsReportParams;
  records: Iterable<StoredAnalyticsEvent>;
  now: number;
}

export interface ReportDateInput {
  query: GetAnalyticsReportParams;
  now: number;
}

export interface SelectReportSampleInput {
  event: RecordedAnalyticsEvent;
  metric: GetAnalyticsReportParams['metric'];
}

export interface ReportSample {
  detail?: string;
  durationMs?: number;
}
