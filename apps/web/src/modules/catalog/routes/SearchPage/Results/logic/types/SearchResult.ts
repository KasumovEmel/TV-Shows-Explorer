import type { Show } from '~/modules/catalog/types/Show';


export interface SearchResult {
  items: Show[];
  genres: string[];
  page: number;
  pageSize: number;
  totalBeforeFilter: number;
  totalAfterFilter: number;
}
