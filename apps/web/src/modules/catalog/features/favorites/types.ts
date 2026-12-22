import type { Show } from '~/modules/catalog/types/Show';


export interface FavoriteAccess {
  signal?: AbortSignal;
  onError: (error: unknown) => void;
}

export interface UseFavoritesOptions extends FavoriteAccess {
  isInitialCountNeeded: boolean;
}

export interface SaveSelection {
  show: Show;
  isSaved: boolean;
}

export type FavoriteChangeResult = 'saved' | 'failed' | 'cancelled' | 'duplicate';

export interface PageFavorites {
  items?: readonly Show[];
  count?: number;
  isLoading: boolean;
  isFailed: boolean;
  refresh: () => void;
  setSaved: (selection: SaveSelection) => Promise<FavoriteChangeResult>;
}
