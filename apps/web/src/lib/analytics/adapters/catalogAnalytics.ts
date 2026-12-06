import { createAnalytics } from '../core/createAnalytics';
import { trackAnalyticsEvent } from '@/api/generated/catalog';
import type { AnalyticsAction, CatalogAnalyticsBinding, CatalogAnalyticsScope } from './types';
import type { TrackAnalyticsEventBody } from '@/api/generated/catalog.schemas';


const catalogAnalytics = createAnalytics<AnalyticsAction, CatalogAnalyticsScope>({
  send: ({ action, scope, eventId, occurredAt, isKeepalive }) => {
    // The discriminated event and its context are renamed together for the API.
    const body = {
      type: action.event,
      params: action.context,
      ...scope,
      eventId,
      occurredAt,
    } as TrackAnalyticsEventBody;

    return trackAnalyticsEvent(
      body,
      isKeepalive ? { adapter: 'fetch', fetchOptions: { keepalive: true } } : undefined,
    );
  },
});

export const { track, prepareEvent } = catalogAnalytics;

export function bindCatalogAnalytics({ scope, email, onError }: CatalogAnalyticsBinding) {
  if (scope === undefined || scope === false) {
    catalogAnalytics.bind({ scope, onError });

    return;
  }
  const identity =
    scope === null ? { email: '', anonymous: true } : email && { email, anonymous: false };
  catalogAnalytics.bind({
    scope: identity ? { analyticsScope: scope, context: identity } : false,
    onError,
  });
}
