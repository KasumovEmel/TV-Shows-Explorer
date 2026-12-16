import { useFavoriteChanges } from './useFavoriteChanges';
import { useFavoriteList } from './useFavoriteList';
import type { PageFavorites, UseFavoritesOptions } from '../../types';


export function useFavorites(options: UseFavoritesOptions): PageFavorites {
  const { commit, ...list } = useFavoriteList(options);
  const { signal, onError } = options;
  const setSaved = useFavoriteChanges({ signal, onError, commit });

  return { ...list, setSaved };
}
