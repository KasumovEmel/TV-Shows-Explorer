import { ApiFailure } from '../../../errors';
import { listMockHalls } from './listMockHalls';
import { requireTicketPurchase } from './requireTicketPurchase';
import type { ConfirmPurchaseParams, TicketPurchase } from '../../types';


function matchHall({ hallId, startsAt, seat }: TicketPurchase) {
  const hall = listMockHalls().find(({ id }) => id === hallId);
  if (
    !hall?.screenings.includes(startsAt) ||
    !hall.seats.some((s) => s.id === seat && s.isAvailable)
  ) {
    throw new ApiFailure({
      status: 400,
      code: 'invalid_input',
      message: 'Invalid ticket selection',
    });
  }

  return hall;
}

export async function confirmPurchase({
  purchase,
  requireEmail,
  flags,
  store,
  catalog,
}: ConfirmPurchaseParams) {
  const email = requireTicketPurchase({ flags, requireEmail });
  const { id, showId, startsAt, seat } = purchase;
  if (await store.has({ email, id })) {
    return;
  }

  matchHall(purchase);
  const show = await catalog.byId(showId);
  requireTicketPurchase({ flags, requireEmail });
  const hall = matchHall(purchase);
  await store.save({
    email,
    ticket: { id, showId, showTitle: show.originalTitle, hallName: hall.name, startsAt, seat },
  });
}
