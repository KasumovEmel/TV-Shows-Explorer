import { removeSavedFavorite } from '../logic/tasks/removeSavedFavorite';
import type { RemoveFavoriteContext } from '../../generated/routes.context';
import type { ServerEnv } from '../../types';


export function removeFavorite(c: RemoveFavoriteContext<ServerEnv>) {
  const items = removeSavedFavorite({
    id: c.req.valid('param').showId,
    session: c.var.token,
    store: c.var.favorites,
    record: c.var.recordConfirmedAnalytics,
  });

  return c.json({ items });
}
