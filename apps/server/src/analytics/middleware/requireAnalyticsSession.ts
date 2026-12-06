import { createMiddleware } from 'hono/factory';

import { readSessionCookie } from '../../lib/sessionCookie';
import type { ServerEnv } from '../../types';


export const requireAnalyticsSession = createMiddleware<ServerEnv>(
  // oxlint-disable-next-line project/object-parameters -- Hono передаёт контекст и next отдельно.
  async (c, next) => {
    c.header('Cache-Control', 'private, no-store');
    c.var.favorites.requireEmail(readSessionCookie(c));
    await next();
  },
);
