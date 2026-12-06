import { ApiFailure } from '../../errors';
import { readSessionCookie } from '../../lib/sessionCookie';
import type { TrackAnalyticsEventContext } from '../../generated/routes.context';
import type { TrackAnalyticsEventBody } from '../../generated/routes.schemas';
import type { ServerEnv } from '../../types';


export async function trackAnalyticsEvent(c: TrackAnalyticsEventContext<ServerEnv>) {
  const body = c.req.valid('json');
  // Orval validates the values but its Zod objects strip additional properties.
  const raw = await c.req.json<TrackAnalyticsEventBody>();
  if (
    Object.keys(raw).length !== Object.keys(body).length ||
    Object.keys(raw.params).length !== Object.keys(body.params).length ||
    Object.keys(raw.context).length !== Object.keys(body.context).length
  ) {
    throw new ApiFailure({
      status: 400,
      code: 'invalid_input',
      message: 'Unexpected event fields',
    });
  }

  const session = c.var.favorites.session(readSessionCookie(c));
  const { analyticsScope, context, ...event } = body;
  if ((analyticsScope?.toLowerCase() ?? null) !== (session?.analyticsScope ?? null)) {
    return c.body(null, 204);
  }
  if (context.email !== (session?.email ?? '') || context.anonymous !== !session) {
    throw new ApiFailure({
      status: 400,
      code: 'invalid_input',
      message: 'Event context does not match the session',
    });
  }
  c.var.analytics.record({ email: session?.email ?? null, event });

  return c.body(null, 204);
}
