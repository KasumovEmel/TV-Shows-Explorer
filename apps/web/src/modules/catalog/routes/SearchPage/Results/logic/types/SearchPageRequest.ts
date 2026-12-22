import type { SearchCriteria } from '../../../logic/types/SearchCriteria';
import type { SearchResult } from './SearchResult';


export interface LoadSearchPageParams {
  criteria: SearchCriteria;
  signal: AbortSignal;
}

export interface SearchPageRequest {
  criteria: SearchCriteria | null;
  signal?: AbortSignal;
}

export interface SearchPageResponse {
  request: SearchPageRequest;
  data?: SearchResult;
  isFailed?: boolean;
}
