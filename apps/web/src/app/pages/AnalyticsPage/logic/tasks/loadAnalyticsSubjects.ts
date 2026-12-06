import { listAnalyticsSubjects } from '@/api/generated/catalog';
import type { LoadAnalyticsPage } from '../../types';


export function loadAnalyticsSubjects({ cursor, signal }: LoadAnalyticsPage) {
  return listAnalyticsSubjects({ cursor: cursor ?? undefined }, { signal });
}
