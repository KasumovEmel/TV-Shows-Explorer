import { getSession, listUpcomingTickets, purchaseTicket } from '~/api/generated/catalog';
import { getHttpFailure } from '~/lib/http';
import type { SubmitPurchaseParams } from '../types/SubmitPurchaseParams';


export async function submitPurchase({
  purchase,
  email,
  signal,
  onChecking,
}: SubmitPurchaseParams) {
  let isRetry = false;
  while (true) {
    signal.throwIfAborted();
    try {
      await purchaseTicket(purchase, { signal });

      return;
    } catch (error) {
      if (signal.aborted || !getHttpFailure(error)?.isNetworkError) {
        throw error;
      }

      // The response can be lost after the server commits the ticket.
      onChecking();
      const { items } = await listUpcomingTickets({ signal });
      if (items.some(({ id }) => id === purchase.id)) {
        return;
      }
      if (isRetry || (await getSession({ signal })).email !== email) {
        throw error;
      }
      isRetry = true;
    }
  }
}
