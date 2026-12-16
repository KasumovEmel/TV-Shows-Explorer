import { ApiFailure } from '../../../errors';
import type { FeatureFlags } from '../../../featureFlags';


export function requireTicketPurchase(flags: FeatureFlags) {
  if (!flags.isEnabled('isTicketPurchaseEnabled')) {
    throw new ApiFailure({
      status: 404,
      code: 'not_found',
      message: 'Ticket purchases are disabled',
    });
  }
}
