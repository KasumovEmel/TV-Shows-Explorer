import type { SearchCriteria } from '../../../../logic/types/SearchCriteria';
import type { LoadSearchPageParams } from '../../../logic/types/SearchPageRequest';
import type { SearchResult } from '../../../logic/types/SearchResult';


export interface LoadPagesThroughParams {
  criteria: SearchCriteria;
  signal: AbortSignal;
  nextPage: number;
  totalPages: number;
  getTarget: () => number;
  append: (result: SearchResult) => void;
  loadPage: (input: LoadSearchPageParams) => Promise<SearchResult>;
}
