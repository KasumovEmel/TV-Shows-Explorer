import type {
  ListAnalyticsEvents200ItemsItem,
  TrackAnalyticsEventBody,
} from '../generated/routes.schemas';
import type { Clock } from '../types';


export type AnalyticsEvent = ListAnalyticsEvents200ItemsItem;

type WithoutSubmissionContext<T> = T extends TrackAnalyticsEventBody
  ? Omit<T, 'analyticsScope' | 'context'>
  : never;

export type ConfirmedAnalyticsAction =
  | { type: 'login_succeeded' | 'logout_succeeded'; params: Record<string, never> }
  | { type: 'favorite_changed'; params: { showId: string; action: 'add' | 'remove' } };

export type RecordedAnalyticsEvent =
  | WithoutSubmissionContext<TrackAnalyticsEventBody>
  | (ConfirmedAnalyticsAction & Pick<AnalyticsEvent, 'eventId' | 'occurredAt'>);

export interface ConfirmedAnalyticsInput {
  email: string;
  action: ConfirmedAnalyticsAction;
}

export type ConfirmedAnalyticsRecorder = (input: ConfirmedAnalyticsInput) => void;

export interface AnalyticsStoreOptions {
  capacity?: number;
  now?: Clock;
}

export interface AnalyticsRecordInput {
  email: string | null;
  event: RecordedAnalyticsEvent;
}

export interface StoredAnalyticsEvent {
  subjectId: string;
  email: string | null;
  sequence: number;
  event: RecordedAnalyticsEvent;
}

export interface AnalyticsPageInput {
  limit: number;
  cursor?: string;
}

export interface AnalyticsHistoryInput extends AnalyticsPageInput {
  subjectId: string;
}
