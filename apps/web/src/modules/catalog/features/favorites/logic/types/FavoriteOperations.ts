import type { FavoriteAccess, SaveSelection } from '../../types';
import type * as api from '~/api/generated/catalog';
import type { Show } from '~/modules/catalog/types/Show';


export interface ChangeFavoriteParams extends SaveSelection {
  signal: AbortSignal;
  operations?: Pick<typeof api, 'addFavorite' | 'removeFavorite'>;
}

export interface QueuedFavoriteChange {
  id: string;
  run: (signal: AbortSignal) => Promise<boolean>;
}

export type FavoriteSnapshot = number | Show[];

export type UpdateFavorites = (items: Show[]) => Show[];

export type CommitFavorites = (update: UpdateFavorites) => void;

export interface FavoriteChanges extends FavoriteAccess {
  commit: CommitFavorites;
}
