import type { GetAnalyticsReportContext } from '../../generated/routes.context';
import type { ServerEnv } from '../../types';


export function getAnalyticsReport(c: GetAnalyticsReportContext<ServerEnv>) {
  return c.json(c.var.analytics.report(c.req.valid('query')));
}
