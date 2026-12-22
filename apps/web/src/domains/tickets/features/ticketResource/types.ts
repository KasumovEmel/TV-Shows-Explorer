export interface TicketAccess {
  signal: AbortSignal;
  onSessionError: (error: unknown) => void;
}

export interface TicketResourceParams<T> extends TicketAccess {
  load: (signal: AbortSignal) => Promise<T>;
}

export interface TicketOptionsParams extends TicketAccess {
  showId: string;
}
