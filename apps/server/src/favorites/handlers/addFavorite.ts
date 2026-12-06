import { saveFavorite } from '../logic/tasks/saveFavorite';
import type { AddFavoriteContext } from '../../generated/routes.context';
import type { ServerEnv } from '../../types';


export async function addFavorite(c: AddFavoriteContext<ServerEnv>) {
  const showId = c.req.valid('param').showId;
  await saveFavorite({
    store: c.var.favorites,
    session: c.var.token,
    id: showId,
    loadShow: (id) => c.var.catalog.byId(id),
    onSaved: (email) =>
      c.var.recordConfirmedAnalytics({
        email,
        action: { type: 'favorite_changed', params: { action: 'add', showId } },
      }),
  });

  return c.body(null, 204);
}
