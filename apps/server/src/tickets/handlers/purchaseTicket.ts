import { confirmPurchase } from '../logic/tasks/confirmPurchase';
import type { PurchaseTicketContext } from '../../generated/routes.context';
import type { ServerEnv } from '../../types';


export async function purchaseTicket(c: PurchaseTicketContext<ServerEnv>) {
  const { catalog, favorites, featureFlags, tickets, token } = c.var;
  await confirmPurchase({
    purchase: c.req.valid('json'),
    requireEmail: () => favorites.requireEmail(token),
    flags: featureFlags,
    store: tickets,
    catalog,
  });

  return c.body(null, 204);
}
