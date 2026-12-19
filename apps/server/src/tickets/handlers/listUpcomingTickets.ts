import type { ListUpcomingTicketsContext } from '../../generated/routes.context';
import type { ServerEnv } from '../../types';


export async function listUpcomingTickets(c: ListUpcomingTicketsContext<ServerEnv>) {
  const { favorites, tickets, token } = c.var;
  const items = await tickets.listUpcoming(favorites.requireEmail(token));
  favorites.requireEmail(token);

  return c.json({ items });
}
