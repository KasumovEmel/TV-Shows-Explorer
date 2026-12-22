import type { RemoveFavoriteParams } from '../types/RemoveFavoriteParams';


export function removeSavedFavorite({ store, session, id, record }: RemoveFavoriteParams) {
  const { items, removedBy } = store.remove({ session, id });
  if (removedBy) {
    record({
      email: removedBy,
      action: { type: 'favorite_changed', params: { action: 'remove', showId: id } },
    });
  }

  return items;
}
