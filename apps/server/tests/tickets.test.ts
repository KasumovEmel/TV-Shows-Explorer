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
import { TicketStore } from '../src/tickets';
import { requestLogin } from './requestLogin';
import type { GetTicketOptions200 } from '../src/generated/routes.schemas';
import type { LoginRequest } from './types';


async function loginHeaders(input: LoginRequest) {
  const response = await requestLogin(input);
  assert.equal(response.status, 200);

  return {
    cookie: response.headers.get('set-cookie')!.split(';')[0],
    'content-type': 'application/json',
  };
}

void test('покупки защищены сессией, принадлежат профилю и читаются после перезапуска', async () => {
  const catalog = new ShowCatalog({
    api: {
      byId: async (id) => ({ id, originalTitle: 'Night Flight', genres: [] }),
      search: async () => [],
    },
  });
  const directory = mkdtempSync(join(tmpdir(), 'season-one-tickets-'));
  const path = join(directory, 'tickets.sqlite');
  const flags = new FeatureFlags();
  const database = new DatabaseSync(path);
  const app = createApp({
    catalog,
    favorites: new FavoritesStore(),
    featureFlags: flags,
    tickets: new TicketStore({ database }),
  });
  const email = 'buyer@example.test';
  const ticketsPath = '/api/tickets';
  const optionsPath = ticketsPath + '/options/1';
  let reopened: DatabaseSync | undefined;
  try {
    assert.equal((await app.request(ticketsPath)).status, 401);
    assert.equal((await app.request(optionsPath)).status, 401);
    const headers = await loginHeaders({ app, email });
    assert.equal((await app.request(optionsPath, { headers })).status, 404);
    flags.merge({ isTicketPurchaseEnabled: true });
    const options = await app.request(optionsPath, { headers });
    assert.equal(options.headers.get('cache-control'), 'private, no-store');
    const { halls } = (await options.json()) as GetTicketOptions200;
    const hall = halls[0];
    const selection = {
      id: randomUUID(),
      showId: '1',
      hallId: hall.id,
      startsAt: hall.screenings.at(-1)!,
      seat: hall.seats.find((seat) => seat.isAvailable)!.id,
    };
    const method = 'POST';
    const body = JSON.stringify(selection);
    const guest = await app.request(ticketsPath, {
      method,
      body,
      headers: { 'content-type': 'application/json' },
    });
    assert.equal(guest.status, 401);
    const unavailable = hall.seats.find((seat) => !seat.isAvailable)!.id;
    const invalid = await app.request(ticketsPath, {
      method,
      headers,
      body: JSON.stringify({ ...selection, seat: unavailable }),
    });
    assert.equal(invalid.status, 400);
    const results = await Promise.all([
      app.request(ticketsPath, { method, headers, body }),
      app.request(ticketsPath, { method, headers, body }),
    ]);
    assert.deepEqual(
      results.map(({ status }) => status),
      [204, 204],
    );
    await app.request('/api/auth/logout', { method, headers });
    assert.equal((await app.request(ticketsPath, { headers })).status, 401);
    database.close();
    reopened = new DatabaseSync(path);
    const next = createApp({
      catalog,
      favorites: new FavoritesStore(),
      tickets: new TicketStore({ database: reopened }),
    });
    const other = await loginHeaders({ app: next, email: 'other@example.test' });
    assert.deepEqual(await (await next.request(ticketsPath, { headers: other })).json(), {
      items: [],
    });
    const owner = await loginHeaders({ app: next, email: email.toUpperCase() });
    const { id, showId, startsAt, seat } = selection;
    const expected = { id, showId, startsAt, seat, showTitle: 'Night Flight', hallName: hall.name };
    assert.deepEqual(await (await next.request(ticketsPath, { headers: owner })).json(), {
      items: [expected],
    });
    assert.equal((await next.request(ticketsPath, { method, headers: owner, body })).status, 404);
    const then = new TicketStore({ database: reopened, now: () => Date.parse(selection.startsAt) });
    assert.deepEqual(then.listUpcoming(email), []);
  } finally {
    if (reopened) {
      reopened.close();
    } else {
      database.close();
    }
    rmSync(directory, { recursive: true, force: true });
  }
});
