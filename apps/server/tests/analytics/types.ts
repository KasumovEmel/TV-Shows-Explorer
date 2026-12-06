import type { RecordedAnalyticsEvent } from '../../src/analytics/types';
import type { createApp } from '../../src/app';
import type {
  ListAnalyticsEventsParams,
  ListAnalyticsSubjectsParams,
} from '../../src/generated/routes.schemas';


export type AnalyticsFixtureOptions = Partial<Parameters<typeof createApp>[0]>;

export type RecordedPageView = Extract<RecordedAnalyticsEvent, { type: 'page_viewed' }>;

export interface AnalyticsSessionFixture {
  cookie: string;
  analyticsScope: string;
}

export interface SubmitAnalyticsOptions {
  body: unknown;
  cookie?: string;
  headers?: Record<string, string>;
}

export interface AnalyticsSubjectsOptions extends ListAnalyticsSubjectsParams {
  cookie?: string;
}

export interface AnalyticsEventsOptions extends ListAnalyticsEventsParams {
  cookie?: string;
  subjectId?: string;
}

export interface FavoriteMutationOptions {
  cookie: string;
  method: 'PUT' | 'DELETE';
  showId?: string;
}
