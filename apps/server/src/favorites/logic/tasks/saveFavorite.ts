import type { SaveFavoriteParams } from '../types/SaveFavoriteParams';


export async function saveFavorite({ store, session, id, loadShow, onSaved }: SaveFavoriteParams) {
  if (store.has({ session, id })) {
    return;
  }

  const email = store.insert({ session, show: await loadShow(id) });
  if (email) {
    onSaved(email);
  }
}
