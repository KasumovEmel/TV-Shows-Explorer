import type { ContentfulStatusCode } from 'hono/utils/http-status';

import type { AnalyticsStore, ConfirmedAnalyticsRecorder } from './analytics';
import type { ShowCatalog } from './catalog';
import type { FavoritesStore } from './favorites';
import type { FeatureFlags, FlagCredentials } from './featureFlags';


export interface ServerEnv {
  Variables: {
    featureFlags: FeatureFlags;
    catalog: ShowCatalog;
    favorites: FavoritesStore;
    analytics: AnalyticsStore;
    recordConfirmedAnalytics: ConfirmedAnalyticsRecorder;
    token: string;
    isCookieSecure: boolean;
  };
}

export type Clock = () => number;

export interface AppOptions {
  featureFlags?: FeatureFlags;
  flagAdmin?: FlagCredentials;
  catalog: ShowCatalog;
  favorites: FavoritesStore;
  analytics?: AnalyticsStore;
  isCookieSecure?: boolean;
}

export interface ApiFailureOptions {
  status: ContentfulStatusCode;
  code: string;
  message: string;
  retryAfter?: string | null;
}
