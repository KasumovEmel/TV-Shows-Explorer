import type { GetAnalyticsReportParams } from '~/api/generated/catalog.schemas';


export interface SavedReport {
  name: string;
  query: GetAnalyticsReportParams;
}

export interface SavedReportInput extends SavedReport {
  email: string;
}
