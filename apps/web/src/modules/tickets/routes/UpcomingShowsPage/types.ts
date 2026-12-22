import type { AccountControls, SessionAccess } from '~/features/session';


export interface UpcomingShowsPageProps extends SessionAccess {
  account: AccountControls;
}

export interface TicketRemoval {
  id: string;
  button: HTMLButtonElement;
}
