import { listMockHalls } from './listMockHalls';
import { requireTicketPurchase } from './requireTicketPurchase';
import type { ReadTicketOptionsParams } from '../../types';


export async function readTicketOptions({ showId, catalog, ...access }: ReadTicketOptionsParams) {
  requireTicketPurchase(access);
  const show = await catalog.byId(showId);
  requireTicketPurchase(access);

  return {
    showId: show.id,
    showTitle: show.originalTitle,
    poster: show.poster,
    halls: listMockHalls(),
  };
}
