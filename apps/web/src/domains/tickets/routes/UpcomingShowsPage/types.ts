import type { AccountControls } from '~/domains/auth/features/session';
import type { TicketAccess } from '~/domains/tickets/features/ticketResource';


export interface UpcomingShowsPageProps extends TicketAccess {
  account: AccountControls;
}

export interface TicketRemoval {
  id: string;
  button: HTMLButtonElement;
}
