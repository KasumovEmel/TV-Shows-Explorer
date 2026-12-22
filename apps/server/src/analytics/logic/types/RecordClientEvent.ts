import type { SessionIdentity } from '../../../favorites';
import type { TrackAnalyticsEventBody } from '../../../generated/routes.schemas';
import type { AnalyticsStore } from '../../AnalyticsStore';


export interface RecordClientEventInput {
  body: TrackAnalyticsEventBody;
  session: SessionIdentity | null;
  store: Pick<AnalyticsStore, 'record'>;
}
