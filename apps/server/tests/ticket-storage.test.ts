import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';

import { createApp } from '../src/app';
import { ShowCatalog } from '../src/catalog';
import { FavoritesStore } from '../src/favorites';
import { FeatureFlags } from '../src/featureFlags';
import { openTicketStore } from '../src/tickets';
import { requestLogin } from './requestLogin';
import type { GetTicketOptions200 } from '../src/generated/routes.schemas';


void test('ожидание записи билета не блокирует API, подтверждение приходит после записи', async (t) => {
  const directory = mkdtempSync(join(tmpdir(), 'season-one-storage-'));
  t.after(() => rmSync(directory, { recursive: true, force: true }));
  const tickets = await openTicketStore(directory);
  const lock = new DatabaseSync(join(directory, 'tickets.sqlite'));
  const featureFlags = new FeatureFlags({ isTicketPurchaseEnabled: true });
  const catalog = new ShowCatalog({
    api: {
      byId: async (id) => ({ id, originalTitle: 'Night Flight', genres: [] }),
      search: async () => [],
    },
  });
  const writing = Promise.withResolvers<void>();
  const app = createApp({
    catalog,
    favorites: new FavoritesStore(),
    featureFlags,
    tickets: {
      ...tickets,
      save(input) {
        const saved = tickets.save(input);
        writing.resolve();

        return saved;
      },
    },
  });
  const email = 'buyer@example.test';
  const id = randomUUID();
  try {
    const login = await requestLogin({ app, email });
    const cookie = login.headers.get('set-cookie')!.split(';')[0];
    const headers = { cookie, 'content-type': 'application/json' };
    const options = await app.request('/api/tickets/options/1', { headers });
    const { halls } = (await options.json()) as GetTicketOptions200;
    const startsAt = halls[0].screenings.at(-1)!;
    const body = JSON.stringify({ id, showId: '1', startsAt, hallId: halls[0].id, seat: 'B2' });
    lock.exec('BEGIN IMMEDIATE');

    const request = () => app.request('/api/tickets', { method: 'POST', headers, body });

    const pending = request();
    await Promise.race([writing.promise, pending]);
    const health = new Promise<Response>((resolve) => {
      setImmediate(() => resolve(app.request('/api/health')));
    });
    assert.equal((await Promise.race([pending, health])).status, 200);
    assert.equal(lock.prepare('SELECT 1 FROM tickets').get(), undefined);
    lock.exec('ROLLBACK');
    assert.equal((await pending).status, 204);
    assert.equal(lock.prepare('SELECT id FROM tickets').get()?.id, id);
    assert.equal((await request()).status, 204);
    assert.equal((await tickets.listUpcoming(email)).length, 1);
    assert.equal(lock.prepare('PRAGMA journal_mode').get()?.journal_mode, 'wal');
  } finally {
    lock.close();
    await tickets.close();
  }
  const reopened = await openTicketStore(directory);
  try {
    assert.equal(await reopened.has({ email, id }), true);
    await reopened.cancelUpcoming({ email, id });
    assert.deepEqual(await reopened.listUpcoming(email), []);
  } finally {
    await reopened.close();
  }
});
