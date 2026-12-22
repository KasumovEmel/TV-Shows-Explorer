import type { ReactNode } from 'react';

import type { SearchCriteria } from '../logic/types/SearchCriteria';
import type { Show } from '~/modules/catalog/types/Show';


export interface SearchCardParams {
  show: Show;
  isFirstCard: boolean;
}

export interface SearchCardList {
  renderCard: (params: SearchCardParams) => ReactNode;
}

export interface ResultsProps extends SearchCardList {
  search: { query: string; signal: AbortSignal } | null;
  criteria: SearchCriteria;
  isEntering: boolean;
  revision: number;
  selectGenre: (value: string) => void;
}

export type RetrySearch = () => void;
