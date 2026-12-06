import type { ListAnalyticsEventsContext } from '../../generated/routes.context';
import type { ServerEnv } from '../../types';


export function listAnalyticsEvents(c: ListAnalyticsEventsContext<ServerEnv>) {
  const { subjectId } = c.req.valid('param');
  const { limit = 50, cursor } = c.req.valid('query');

  return c.json(c.var.analytics.listEvents({ subjectId, limit, cursor }));
}
