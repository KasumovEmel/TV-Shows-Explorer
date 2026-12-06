import type { CursorCodec } from '../cursor/CursorCodec';
import type { AnalyticsHistoryInput, AnalyticsPageInput, StoredAnalyticsEvent } from '../types';


export interface ReadAnalyticsSubjectsInput extends AnalyticsPageInput {
  records: Iterable<StoredAnalyticsEvent>;
  codec: CursorCodec;
}

export interface ProfileEventCount {
  email: string | null;
  eventCount: number;
}

export interface ReadAnalyticsHistoryInput extends AnalyticsHistoryInput {
  records: Iterable<StoredAnalyticsEvent>;
  sequence: number;
  codec: CursorCodec;
}
