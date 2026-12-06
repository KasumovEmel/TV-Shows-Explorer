import { z } from 'zod';

import { ApiFailure } from '../../errors';
import { writeSessionCookie } from '../../lib/sessionCookie';
import { sessionLifetimeSeconds } from '../session';
import type { LoginContext } from '../../generated/routes.context';
import type { ServerEnv } from '../../types';


export function login(c: LoginContext<ServerEnv>) {
  const email = c.req.valid('json').email.trim().toLowerCase();
  if (!z.email().safeParse(email).success) {
    throw new ApiFailure({ status: 400, code: 'invalid_input', message: 'Invalid email' });
  }
  const { token, analyticsScope } = c.var.favorites.login(email);
  c.var.favorites.logout(c.var.token);
  writeSessionCookie({
    context: c,
    token,
    isSecure: c.var.isCookieSecure,
    maxAge: sessionLifetimeSeconds,
  });
  c.var.recordConfirmedAnalytics({ email, action: { type: 'login_succeeded', params: {} } });

  return c.json({ email, analyticsScope });
}
