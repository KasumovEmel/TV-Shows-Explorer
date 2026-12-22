import type { GetTicketOptions200, PurchaseTicketBody } from '~/api/generated/catalog.schemas';
import type { AccountControls, SessionAccess } from '~/features/session';


export interface BuyTicketPageProps extends SessionAccess {
  account: AccountControls & { email: string };
  showId: string;
}

export interface TicketDraftParams {
  showId: string;
  options?: GetTicketOptions200;
}

export type TicketStep = 'hall' | 'seat' | 'screening' | 'summary';

export type TicketSelection = Omit<PurchaseTicketBody, 'id'>;
