import type { GetSessionContext } from '../../generated/routes.context';
import type { ServerEnv } from '../../types';


export function getSession(c: GetSessionContext<ServerEnv>) {
  const session = c.var.favorites.session(c.var.token);

  return c.json({ email: session?.email ?? null, analyticsScope: session?.analyticsScope ?? null });
}
