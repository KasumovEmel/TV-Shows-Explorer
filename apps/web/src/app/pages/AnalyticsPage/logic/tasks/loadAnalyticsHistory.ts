import { listAnalyticsEvents } from '@/api/generated/catalog';
import type { LoadAnalyticsEvents } from '../../types';


export function loadAnalyticsHistory({ subjectId, cursor, signal }: LoadAnalyticsEvents) {
  return listAnalyticsEvents(subjectId, { cursor: cursor ?? undefined }, { signal });
}
