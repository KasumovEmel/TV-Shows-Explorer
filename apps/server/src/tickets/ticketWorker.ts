import { DatabaseSync } from 'node:sqlite';
import { parentPort, workerData } from 'node:worker_threads';

import { TicketStore } from './TicketStore.ts';
import type { TicketCommand, TicketRequest } from './types';


if (!parentPort || typeof workerData !== 'string') {
  throw new Error('Ticket storage requires a worker and database path');
}
const port = parentPort;
const database = new DatabaseSync(workerData, { timeout: 5000 });
database.exec('PRAGMA journal_mode = WAL; PRAGMA synchronous = FULL;');
const store = new TicketStore({ database });

function execute(command: TicketCommand) {
  switch (command.operation) {
    case 'has':
      return store.has(command.value);
    case 'save':
      return store.save(command.value);
    case 'cancelUpcoming':
      return store.cancelUpcoming(command.value);
    case 'listUpcoming':
      return store.listUpcoming(command.value);
  }
}

port.on('message', (request: TicketRequest) => {
  if (request === 'close') {
    database.close();
    port.close();

    return;
  }
  const { id, command } = request;
  try {
    port.postMessage({ id, result: execute(command) });
  } catch (error) {
    port.postMessage({ id, error });
  }
});
port.postMessage('ready');
