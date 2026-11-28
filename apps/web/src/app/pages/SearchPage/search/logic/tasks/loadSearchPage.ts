import { searchShows } from '@/api/generated/catalog';
import type { LoadSearchPageParams } from '../types/SearchPageRequest';


export function loadSearchPage({
  criteria,
  signal,
  requestPage = searchShows,
}: LoadSearchPageParams) {
  return requestPage(criteria, { signal });
}
