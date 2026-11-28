import type { SaveSelection } from '../types';
import type * as api from '@/api/generated/catalog';
import type { Show } from '@/app/types/show.types';


export interface ChangeFavoriteParams extends SaveSelection {
  signal: AbortSignal;
  operations?: Pick<typeof api, 'addFavorite' | 'removeFavorite'>;
}

export interface ListFavoritesParams {
  signal: AbortSignal;
  request?: typeof api.listFavorites;
}

export interface QueuedFavoriteChange {
  id: string;
  run: (signal: AbortSignal) => Promise<boolean>;
}

export type FavoriteSnapshot = number | Show[];

export type UpdateFavorites = (items: Show[]) => Show[];

export type CommitFavorites = (update: UpdateFavorites) => void;

export interface FavoriteAccess {
  signal?: AbortSignal;
  onError: (error: unknown) => void;
}

export interface FavoriteChanges extends FavoriteAccess {
  commit: CommitFavorites;
}
