import { createContext, useContext, useLayoutEffect } from 'react';

import { bindCatalogAnalytics, prepareEvent, track } from './catalogAnalytics';
import type { AnalyticsProviderProps } from './types';


const analytics = { track, prepareEvent };
const AnalyticsContext = createContext(analytics);

export function AnalyticsProvider({ scope, email, onError, children }: AnalyticsProviderProps) {
  useLayoutEffect(() => bindCatalogAnalytics({ scope, email, onError }), [scope, email, onError]);

  return <AnalyticsContext.Provider value={analytics}>{children}</AnalyticsContext.Provider>;
}

export function useTrackAnalytics() {
  return useContext(AnalyticsContext);
}
