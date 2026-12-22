import { readTicketOptions } from '../logic/tasks/readTicketOptions';
import type { GetTicketOptionsContext } from '../../generated/routes.context';
import type { ServerEnv } from '../../types';


export async function getTicketOptions(c: GetTicketOptionsContext<ServerEnv>) {
  const { catalog, favorites, featureFlags, token } = c.var;
  const options = await readTicketOptions({
    showId: c.req.valid('param').showId,
    catalog,
    flags: featureFlags,
    requireEmail: () => favorites.requireEmail(token),
  });

  return c.json(options);
}
