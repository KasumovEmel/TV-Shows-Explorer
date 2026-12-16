import type { CursorCodec } from '../../cursor/CursorCodec';
import type { AnalyticsHistoryInput, StoredAnalyticsEvent } from '../../types';


export interface ReadAnalyticsHistoryInput extends AnalyticsHistoryInput {
  records: Iterable<StoredAnalyticsEvent>;
  sequence: number;
  codec: CursorCodec;
}
