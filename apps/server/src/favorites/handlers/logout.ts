import { clearSessionCookie } from '../../lib/sessionCookie';
import type { LogoutContext } from '../../generated/routes.context';
import type { ServerEnv } from '../../types';


export function logout(c: LogoutContext<ServerEnv>) {
  const email = c.var.favorites.logout(c.var.token);
  clearSessionCookie({ context: c, isSecure: c.var.isCookieSecure });
  if (email) {
    c.var.recordConfirmedAnalytics({ email, action: { type: 'logout_succeeded', params: {} } });
  }

  return c.body(null, 204);
}
