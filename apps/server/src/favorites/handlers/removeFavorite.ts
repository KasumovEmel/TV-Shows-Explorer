import type { RemoveFavoriteContext } from '../../generated/routes.context';
import type { ServerEnv } from '../../types';


export function removeFavorite(c: RemoveFavoriteContext<ServerEnv>) {
  const showId = c.req.valid('param').showId;
  const { items, removedBy } = c.var.favorites.remove({ session: c.var.token, id: showId });
  if (removedBy) {
    c.var.recordConfirmedAnalytics({
      email: removedBy,
      action: { type: 'favorite_changed', params: { action: 'remove', showId } },
    });
  }

  return c.json({ items });
}
