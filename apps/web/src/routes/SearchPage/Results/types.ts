import type { ReactNode } from 'react';

import type { SearchCriteria } from '../logic/types/SearchCriteria';
import type { Show } from '~/domains/catalog/types/Show';


export interface SearchCardList {
  renderCard: (show: Show) => ReactNode;
}

export interface ResultsProps extends SearchCardList {
  search: { query: string; signal: AbortSignal } | null;
  criteria: SearchCriteria;
  isEntering: boolean;
  revision: number;
  selectGenre: (value: string) => void;
}

export type RetrySearch = () => void;
