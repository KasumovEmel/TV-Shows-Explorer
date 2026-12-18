import type { TicketAccess } from '~/domains/tickets/features/ticketResource';


export interface ConfirmPurchaseOptions extends TicketAccess {
  onExpired: () => void;
}

export interface PurchaseAttempt {
  key: string;
  id: string;
}
