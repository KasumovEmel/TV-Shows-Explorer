import * as api from '@/api/generated/catalog';
import type { ChangeFavoriteParams, UpdateFavorites } from '../types/FavoriteOperations';


export async function changeFavorite({
  show,
  isSaved,
  signal,
  operations = api,
}: ChangeFavoriteParams): Promise<UpdateFavorites> {
  if (isSaved) {
    await operations.addFavorite(show.id, { signal });

    return (items) => [show, ...items.filter((item) => item.id !== show.id)];
  }
  const { items } = await operations.removeFavorite(show.id, { signal });

  return () => items;
}
