import type { ReactNode } from 'react';

import type { SearchCriteria, SearchResult } from '../../../search';
import type { SearchCardList } from '../../types';


export interface ShowListProps extends SearchCardList {
  first?: SearchResult;
  criteria: SearchCriteria;
  signal?: AbortSignal;
  isLoading: boolean;
  renderPageError: (retry: () => void) => ReactNode;
}
