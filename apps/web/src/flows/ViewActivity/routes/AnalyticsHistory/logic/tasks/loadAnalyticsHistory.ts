import { listAnalyticsEvents } from '~/api/generated/catalog';
import type { LoadAnalyticsEvents } from '../types/LoadAnalyticsEvents';


export function loadAnalyticsHistory({ subjectId, cursor, signal }: LoadAnalyticsEvents) {
  return listAnalyticsEvents(subjectId, { cursor: cursor ?? undefined }, { signal });
}
