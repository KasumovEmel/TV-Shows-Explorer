import { Hono } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import { HTTPException } from 'hono/http-exception';

import {
  AnalyticsStore,
  createConfirmedAnalyticsRecorder,
  limitAnalyticsBody,
  requireAnalyticsSession,
  validateAnalyticsMediaType,
} from './analytics';
import { normalizeCspReport } from './cspReports';
import { ApiFailure } from './errors';
import { createFavoriteSessionMiddleware } from './favorites';
import { createFlagAdminMiddleware, FeatureFlags } from './featureFlags';
import routes from './generated/routes';
import { TicketStore } from './tickets';
import type { AppOptions, ServerEnv } from './types';


export function createApp({
  catalog,
  favorites,
  tickets = new TicketStore(),
  analytics = new AnalyticsStore(),
  featureFlags = new FeatureFlags(),
  flagAdmin,
  isCookieSecure = false,
}: AppOptions) {
  const app = new Hono<ServerEnv>();
  const recordConfirmedAnalytics = createConfirmedAnalyticsRecorder(analytics);

  // oxlint-disable-next-line project/object-parameters -- Hono передаёт контекст и next отдельно.
  app.use('/api/*', async (c, next) => {
    if (process.env.RELEASE_SHA) {
      c.header('X-Release-Revision', process.env.RELEASE_SHA);
    }
    c.set('isCookieSecure', isCookieSecure);
    c.set('catalog', catalog);
    c.set('favorites', favorites);
    c.set('tickets', tickets);
    c.set('analytics', analytics);
    c.set('recordConfirmedAnalytics', recordConfirmedAnalytics);
    c.set('featureFlags', featureFlags);
    await next();
    if (c.res.status === 400) {
      c.res = c.json({ code: 'invalid_input', message: 'Invalid request parameters' }, 400);
    }
  });

  const session = createFavoriteSessionMiddleware();

  app.post('/api/csp-reports', bodyLimit({ maxSize: 16 * 1024 }), normalizeCspReport);
  app.patch('/api/feature-flags', createFlagAdminMiddleware(flagAdmin));
  app.post('/api/analytics/events', limitAnalyticsBody, validateAnalyticsMediaType);
  app.get('/api/analytics/subjects', requireAnalyticsSession);
  app.get('/api/analytics/subjects/:subjectId/events', requireAnalyticsSession);
  app.get('/api/analytics/report', requireAnalyticsSession);

  app.use('/api/auth/*', session);

  app.use('/api/favorites/*', session);

  app.use('/api/tickets/*', session);

  app.route('/', routes);
  app.notFound((c) => c.json({ code: 'not_found', message: 'Unknown API route' }, 404));
  // oxlint-disable-next-line project/object-parameters -- Hono передаёт ошибку и контекст отдельно.
  app.onError((err, c) => {
    if (err instanceof HTTPException && err.status === 400) {
      return c.json({ code: 'invalid_input', message: 'Invalid request parameters' }, 400);
    }
    if (err instanceof ApiFailure) {
      if (err.retryAfter) {
        c.header('Retry-After', err.retryAfter);
      }

      return c.json({ code: err.code, message: err.message }, err.status);
    }
    if (err instanceof HTTPException) {
      return err.getResponse();
    }
    console.error('API error', err);

    return c.json({ code: 'internal_error', message: 'Internal server error' }, 500);
  });

  return app;
}
