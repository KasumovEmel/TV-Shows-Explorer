import type { RemoveFavoriteContext } from '../../generated/routes.context';
import type { ServerEnv } from '../../types';


export function removeFavorite(c: RemoveFavoriteContext<ServerEnv>) {
  const items = c.var.favorites.remove({ session: c.var.token, id: c.req.valid('param').showId });

  return c.json({ items });
}
