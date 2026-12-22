import { ApiFailure } from '../../../errors';
import type { TicketAccess } from '../../types';


export function requireTicketPurchase({ flags, requireEmail }: TicketAccess) {
  const email = requireEmail();
  if (!flags.isEnabled('isTicketPurchaseEnabled')) {
    throw new ApiFailure({
      status: 404,
      code: 'not_found',
      message: 'Ticket purchases are disabled',
    });
  }

  return email;
}
