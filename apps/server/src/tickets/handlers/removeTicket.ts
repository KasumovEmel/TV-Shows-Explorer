import type { RemoveTicketContext } from '../../generated/routes.context';
import type { ServerEnv } from '../../types';


export function removeTicket(c: RemoveTicketContext<ServerEnv>) {
  const { favorites, tickets, token } = c.var;
  tickets.cancelUpcoming({
    email: favorites.requireEmail(token),
    id: c.req.valid('param').ticketId,
  });

  return c.body(null, 204);
}
