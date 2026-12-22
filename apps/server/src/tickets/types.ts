import type { DatabaseSync } from 'node:sqlite';

import type { ShowCatalog } from '../catalog';
import type { FeatureFlags } from '../featureFlags';
import type {
  ListUpcomingTickets200ItemsItem,
  PurchaseTicketBody,
} from '../generated/routes.schemas';
import type { Clock } from '../types';


export type Ticket = ListUpcomingTickets200ItemsItem;

export type TicketPurchase = PurchaseTicketBody;

export interface TicketStoreOptions {
  database?: DatabaseSync;
  now?: Clock;
}

export interface TicketOwner {
  email: string;
  id: string;
}

export interface SaveTicketParams {
  email: string;
  ticket: Ticket;
}

export interface TicketStorage {
  has(owner: TicketOwner): boolean | Promise<boolean>;
  save(input: SaveTicketParams): void | Promise<void>;
  cancelUpcoming(owner: TicketOwner): void | Promise<void>;
  listUpcoming(email: string): Ticket[] | Promise<Ticket[]>;
}

export type TicketCommand =
  | { operation: 'has' | 'cancelUpcoming'; value: TicketOwner }
  | { operation: 'save'; value: SaveTicketParams }
  | { operation: 'listUpcoming'; value: string };

export type TicketRequest = 'close' | { id: number; command: TicketCommand };

export interface TicketResponse {
  id: number;
  result?: boolean | Ticket[];
  error?: Error;
}

export interface TicketAccess {
  requireEmail: () => string;
  flags: FeatureFlags;
}

export interface ReadTicketOptionsParams extends TicketAccess {
  showId: string;
  catalog: ShowCatalog;
}

export interface ConfirmPurchaseParams extends TicketAccess {
  purchase: TicketPurchase;
  store: TicketStorage;
  catalog: ShowCatalog;
}
