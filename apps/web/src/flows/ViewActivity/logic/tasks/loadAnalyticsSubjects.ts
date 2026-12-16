import { listAnalyticsSubjects } from '~/api/generated/catalog';
import type { LoadAnalyticsPage } from '../types/AnalyticsPages';


export function loadAnalyticsSubjects({ cursor, signal }: LoadAnalyticsPage) {
  return listAnalyticsSubjects({ cursor: cursor ?? undefined }, { signal });
}
