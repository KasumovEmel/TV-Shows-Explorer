import { DatabaseSync } from 'node:sqlite';
import type { StatementSync } from 'node:sqlite';

import type { Clock } from '../types';
import type { SaveTicketParams, Ticket, TicketOwner, TicketStoreOptions } from './types';


export class TicketStore {
  private readonly now: Clock;
  private readonly findTicket: StatementSync;
  private readonly insertTicket: StatementSync;
  private readonly readUpcoming: StatementSync;
  private readonly cancelTicket: StatementSync;

  constructor({
    database = new DatabaseSync(':memory:'),
    now = Date.now,
  }: TicketStoreOptions = {}) {
    this.now = now;
    database.exec(`
      CREATE TABLE IF NOT EXISTS tickets (
        email TEXT NOT NULL,
        id TEXT NOT NULL,
        starts_at TEXT NOT NULL,
        snapshot TEXT NOT NULL,
        PRIMARY KEY (email, id)
      ) STRICT;
      CREATE INDEX IF NOT EXISTS tickets_upcoming ON tickets (email, starts_at, id);
      CREATE TABLE IF NOT EXISTS ticket_cancellations (
        email TEXT NOT NULL,
        id TEXT NOT NULL,
        PRIMARY KEY (email, id),
        FOREIGN KEY (email, id) REFERENCES tickets (email, id) ON DELETE CASCADE
      ) STRICT;
    `);
    this.findTicket = database.prepare('SELECT 1 FROM tickets WHERE email = ? AND id = ?');
    this.insertTicket = database.prepare(`
      INSERT INTO tickets (email, id, starts_at, snapshot) VALUES (?, ?, ?, ?)
      ON CONFLICT (email, id) DO NOTHING
    `);
    this.readUpcoming = database.prepare(`
      SELECT snapshot FROM tickets
      WHERE email = ? AND starts_at > ? AND NOT EXISTS (
        SELECT 1 FROM ticket_cancellations WHERE email = tickets.email AND id = tickets.id
      )
      ORDER BY starts_at, id
    `);
    this.cancelTicket = database.prepare(`
      INSERT INTO ticket_cancellations (email, id)
      SELECT email, id FROM tickets WHERE email = ? AND id = ? AND starts_at > ?
      ON CONFLICT (email, id) DO NOTHING
    `);
  }

  has({ email, id }: TicketOwner) {
    return this.findTicket.get(email, id) !== undefined;
  }

  save({ email, ticket }: SaveTicketParams) {
    this.insertTicket.run(email, ticket.id, ticket.startsAt, JSON.stringify(ticket));
  }

  cancelUpcoming({ email, id }: TicketOwner) {
    this.cancelTicket.run(email, id, new Date(this.now()).toISOString());
  }

  listUpcoming(email: string): Ticket[] {
    return this.readUpcoming
      .all(email, new Date(this.now()).toISOString())
      .map(({ snapshot }) => JSON.parse(String(snapshot)) as Ticket);
  }
}
