import type { ListAnalyticsSubjectsContext } from '../../generated/routes.context';
import type { ServerEnv } from '../../types';


export function listAnalyticsSubjects(c: ListAnalyticsSubjectsContext<ServerEnv>) {
  const { limit = 50, cursor } = c.req.valid('query');

  return c.json(c.var.analytics.listSubjects({ limit, cursor }));
}
