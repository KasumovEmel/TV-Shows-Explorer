import { clearSessionCookie } from '../../lib/sessionCookie';
import type { LogoutContext } from '../../generated/routes.context';
import type { ServerEnv } from '../../types';


export function logout(c: LogoutContext<ServerEnv>) {
  c.var.favorites.logout(c.var.token);
  clearSessionCookie({ context: c, isSecure: c.var.isCookieSecure });

  return c.body(null, 204);
}
