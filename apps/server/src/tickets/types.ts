import type { DatabaseSync } from 'node:sqlite';

import type { ShowCatalog } from '../catalog';
import type { FeatureFlags } from '../featureFlags';
import type {
  ListUpcomingTickets200ItemsItem,
  PurchaseTicketBody,
} from '../generated/routes.schemas';
import type { Clock } from '../types';
import type { TicketStore } from './TicketStore';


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

export interface ConfirmPurchaseParams {
  purchase: TicketPurchase;
  requireEmail: () => string;
  flags: FeatureFlags;
  store: TicketStore;
  catalog: ShowCatalog;
}
