import { once } from 'node:events';
import { mkdirSync } from 'node:fs';
import { extname, join } from 'node:path';
import { Worker } from 'node:worker_threads';

import type { SaveTicketParams, Ticket, TicketCommand, TicketOwner, TicketResponse } from './types';


export async function openTicketStore(directory: string) {
  mkdirSync(directory, { recursive: true, mode: 0o700 });
  const entry = new URL('./ticketWorker' + extname(import.meta.url), import.meta.url);
  const worker = new Worker(entry, {
    workerData: join(directory, 'tickets.sqlite'),
    execArgv: [],
  });
  // Start accepting HTTP requests only after SQLite has opened and prepared its statements.
  await once(worker, 'message');
  let sequence = 0;
  let isClosed = false;
  const pending = new Map<number, PromiseWithResolvers<unknown>>();
  worker.on('message', ({ id, result, error }: TicketResponse) => {
    const request = pending.get(id);
    pending.delete(id);
    if (error) {
      request?.reject(error);
    } else {
      request?.resolve(result);
    }
  });
  worker.once('exit', () => {
    isClosed = true;
    for (const request of pending.values()) {
      request.reject(new Error('Ticket storage stopped'));
    }
    pending.clear();
  });

  function run<T>(command: TicketCommand) {
    if (isClosed) {
      return Promise.reject<T>(new Error('Ticket storage closed'));
    }
    const id = ++sequence;
    const request = Promise.withResolvers<unknown>();
    pending.set(id, request);
    worker.postMessage({ id, command });

    return request.promise as Promise<T>;
  }

  async function close() {
    if (!isClosed) {
      isClosed = true;
      const exited = once(worker, 'exit');
      worker.postMessage('close');
      await exited;
    }
  }

  return {
    has: (value: TicketOwner) => run<boolean>({ operation: 'has', value }),
    save: (value: SaveTicketParams) => run<void>({ operation: 'save', value }),
    cancelUpcoming: (value: TicketOwner) => run<void>({ operation: 'cancelUpcoming', value }),
    listUpcoming: (value: string) => run<Ticket[]>({ operation: 'listUpcoming', value }),
    close,
  };
}
