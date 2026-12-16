import type { ListUpcomingTicketsContext } from '../../generated/routes.context';
import type { ServerEnv } from '../../types';


export function listUpcomingTickets(c: ListUpcomingTicketsContext<ServerEnv>) {
  const { favorites, tickets, token } = c.var;

  return c.json({ items: tickets.listUpcoming(favorites.requireEmail(token)) });
}
