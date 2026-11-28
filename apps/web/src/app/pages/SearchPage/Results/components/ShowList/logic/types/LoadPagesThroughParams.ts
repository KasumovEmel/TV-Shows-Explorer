import type { loadSearchPage, SearchCriteria, SearchResult } from '../../../../../search';


export interface LoadPagesThroughParams {
  criteria: SearchCriteria;
  signal: AbortSignal;
  nextPage: number;
  totalPages: number;
  getTarget: () => number;
  append: (result: SearchResult) => void;
  loadPage: typeof loadSearchPage;
}
