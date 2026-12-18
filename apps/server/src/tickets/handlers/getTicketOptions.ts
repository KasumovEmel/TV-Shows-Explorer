import { listMockHalls } from '../logic/tasks/listMockHalls';
import { requireTicketPurchase } from '../logic/tasks/requireTicketPurchase';
import type { GetTicketOptionsContext } from '../../generated/routes.context';
import type { ServerEnv } from '../../types';


export async function getTicketOptions(c: GetTicketOptionsContext<ServerEnv>) {
  const { catalog, favorites, featureFlags, token } = c.var;
  favorites.requireEmail(token);
  requireTicketPurchase(featureFlags);
  const show = await catalog.byId(c.req.valid('param').showId);
  favorites.requireEmail(token);
  requireTicketPurchase(featureFlags);

  return c.json({
    showId: show.id,
    showTitle: show.originalTitle,
    poster: show.poster,
    halls: listMockHalls(),
  });
}
