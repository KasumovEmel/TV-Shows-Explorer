import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

import { TicketStore } from './TicketStore';


export function openTicketStore(directory: string) {
  mkdirSync(directory, { recursive: true, mode: 0o700 });

  return new TicketStore({ database: new DatabaseSync(join(directory, 'tickets.sqlite')) });
}
