import type { SearchShowsParams, Show } from '../../../../generated/routes.schemas';
import type { CatalogCache } from '../../../CatalogCache';
import type { CatalogSource } from '../../../types';


export interface SearchCatalogParams {
  criteria: SearchShowsParams;
  searches: Pick<CatalogCache<Show[]>, 'get'>;
  shows: Pick<CatalogCache<Show>, 'store'>;
  api: Pick<CatalogSource, 'search'>;
}

export interface PaginateShowsParams {
  shows: Show[];
  genre: string | undefined;
  page: number;
}
