import type { TicketAccess } from '~/domains/tickets/features/ticketResource';


export type PurchasePhase = 'idle' | 'confirming' | 'checking';

export interface ConfirmPurchaseOptions extends TicketAccess {
  email: string;
  onExpired: () => void;
  playArrival: (signal: AbortSignal) => Promise<void>;
}

export interface PurchaseAttempt {
  key: string;
  id: string;
}
