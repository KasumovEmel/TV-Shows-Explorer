import type { ReportBreakdown } from '../types/ReportBreakdown';


export function isReportBreakdownAllowed({ metric, groupBy, detail }: ReportBreakdown) {
  return metric !== 'visits' || (groupBy !== 'detail' && !detail);
}
