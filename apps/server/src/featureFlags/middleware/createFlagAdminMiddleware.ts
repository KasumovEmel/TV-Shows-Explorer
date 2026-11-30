import { basicAuth } from 'hono/basic-auth';
import type { MiddlewareHandler } from 'hono';

import type { FlagCredentials } from '../types';


export function createFlagAdminMiddleware(credentials?: FlagCredentials): MiddlewareHandler {
  const auth =
    credentials?.username &&
    credentials.password &&
    basicAuth({
      username: credentials.username,
      password: credentials.password,
      realm: 'Feature flags',
      invalidUserMessage: {
        code: 'unauthorized',
        message: 'Flag administrator credentials required',
      },
    });

  // oxlint-disable-next-line project/object-parameters -- Hono передаёт контекст и next отдельно.
  return async (c, next) => {
    c.header('Cache-Control', 'no-store');
    if (!auth) {
      return c.json({ code: 'unavailable', message: 'Flag administration is disabled' }, 503);
    }
    const site = c.req.header('Sec-Fetch-Site');
    if (site && site !== 'none' && site !== 'same-origin') {
      return c.json({ code: 'forbidden', message: 'Cross-origin request refused' }, 403);
    }

    return await auth(c, next);
  };
}
