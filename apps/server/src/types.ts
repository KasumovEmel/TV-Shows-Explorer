import type { ContentfulStatusCode } from 'hono/utils/http-status';

import type { AnalyticsStore, ConfirmedAnalyticsRecorder } from './analytics';
import type { ShowCatalog } from './catalog';
import type { FavoritesStore } from './favorites';
import type { FeatureFlags } from './featureFlags';
import type { TicketStorage } from './tickets';


export interface ServerEnv {
  Variables: {
    featureFlags: FeatureFlags;
    catalog: ShowCatalog;
    favorites: FavoritesStore;
    tickets: TicketStorage;
    analytics: AnalyticsStore;
    recordConfirmedAnalytics: ConfirmedAnalyticsRecorder;
    token: string;
    isCookieSecure: boolean;
  };
}

export type Clock = () => number;

export interface AppOptions {
  featureFlags?: FeatureFlags;
  catalog: ShowCatalog;
  favorites: FavoritesStore;
  tickets?: TicketStorage;
  analytics?: AnalyticsStore;
  isCookieSecure?: boolean;
}

export interface ApiFailureOptions {
  status: ContentfulStatusCode;
  code: string;
  message: string;
  retryAfter?: string | null;
}
