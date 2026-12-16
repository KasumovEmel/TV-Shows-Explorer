import type { GetTicketOptions200, PurchaseTicketBody } from '~/api/generated/catalog.schemas';
import type { AccountControls } from '~/domains/auth/features/session';
import type { TicketAccess } from '~/domains/tickets/features/ticketResource';


export interface BuyTicketProps extends TicketAccess {
  account: AccountControls;
  showId: string;
}

export interface TicketDraftParams {
  showId: string;
  options?: GetTicketOptions200;
}

export type TicketStep = 'hall' | 'screening' | 'seat' | 'summary';

export type TicketSelection = Omit<PurchaseTicketBody, 'id'>;
