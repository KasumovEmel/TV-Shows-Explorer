export { prepareEvent, track } from './adapters/catalogAnalytics';
export { AnalyticsProvider, useTrackAnalytics } from './adapters/react';
export type {
  AnalyticsAction,
  AnalyticsField,
  AnalyticsGenre,
  AnalyticsPageLeaveReason,
  AnalyticsScreen,
  KnownAnalyticsGenre,
  SearchStartMethod,
} from './adapters/types';
export { createAnalytics } from './core/createAnalytics';
export { EVENTS } from './events.types';
