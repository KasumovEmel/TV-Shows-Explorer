import type { SessionAccess } from '~/features/session';


export interface TicketResourceParams<T> extends SessionAccess {
  load: (signal: AbortSignal) => Promise<T>;
}

export interface TicketOptionsParams extends SessionAccess {
  showId: string;
}
