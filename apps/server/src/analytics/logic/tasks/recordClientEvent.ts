import type { RecordClientEventInput } from '../types/RecordClientEvent';


export function recordClientEvent({ body, session, store }: RecordClientEventInput) {
  const { analyticsScope, context, ...event } = body;
  if ((analyticsScope?.toLowerCase() ?? null) !== (session?.analyticsScope ?? null)) {
    return 'staleSession';
  }
  if (context.email !== (session?.email ?? '') || context.anonymous !== !session) {
    return 'invalidContext';
  }
  store.record({ email: session?.email ?? null, event });

  return 'accepted';
}
