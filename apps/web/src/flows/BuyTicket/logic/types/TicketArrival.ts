export interface TicketArrival {
  ticket: HTMLElement | null;
  link: HTMLAnchorElement | null;
  signal: AbortSignal;
}
