import type { ReactNode } from 'react';

import type { SearchCriteria } from '../../../logic/types/SearchCriteria';
import type { SearchResult } from '../../logic/types/SearchResult';
import type { SearchCardList } from '../../types';


export interface ShowListProps extends SearchCardList {
  first?: SearchResult;
  criteria: SearchCriteria;
  signal?: AbortSignal;
  isLoading: boolean;
  renderPageError: (retry: () => void) => ReactNode;
}
