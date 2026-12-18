import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import test from 'node:test';

import { createApp } from '../src/app';
import { ShowCatalog } from '../src/catalog';
import { FavoritesStore } from '../src/favorites';
import { FeatureFlags } from '../src/featureFlags';
import { requestLogin } from './requestLogin';
import type { GetTicketOptions200, ListUpcomingTickets200 } from '../src/generated/routes.schemas';


void test('удаление действует только для владельца и переживает повтор покупки', async () => {
  const catalog = new ShowCatalog({
    api: {
      byId: async (id) => ({ id, originalTitle: 'Night Flight', genres: [] }),
      search: async () => [],
    },
  });
  const featureFlags = new FeatureFlags();
  featureFlags.merge({ isTicketPurchaseEnabled: true });
  const app = createApp({ catalog, favorites: new FavoritesStore(), featureFlags });
  const owner = await requestLogin({ app, email: 'owner@example.test' });
  const other = await requestLogin({ app, email: 'other@example.test' });
  const headers = {
    cookie: owner.headers.get('set-cookie')!.split(';')[0],
    'content-type': 'application/json',
  };
  const otherHeaders = { cookie: other.headers.get('set-cookie')!.split(';')[0] };
  const ticketsPath = '/api/tickets';
  const id = randomUUID();
  const path = ticketsPath + '/' + id;
  const method = 'DELETE';
  const options = await app.request(ticketsPath + '/options/1', { headers });
  const { halls } = (await options.json()) as GetTicketOptions200;
  const hall = halls[0];
  const body = JSON.stringify({
    id,
    showId: '1',
    hallId: hall.id,
    startsAt: hall.screenings.at(-1),
    seat: hall.seats.find((seat) => seat.isAvailable)!.id,
  });
  const purchase = { method: 'POST', headers, body };
  assert.equal((await app.request(ticketsPath, purchase)).status, 204);
  assert.equal((await app.request(path, { method })).status, 401);
  assert.equal((await app.request(ticketsPath + '/invalid', { method, headers })).status, 400);
  assert.equal((await app.request(path, { method, headers: otherHeaders })).status, 204);
  const before = (await (
    await app.request(ticketsPath, { headers })
  ).json()) as ListUpcomingTickets200;
  assert.deepEqual(
    before.items.map((ticket) => ticket.id),
    [id],
  );

  featureFlags.merge({ isTicketPurchaseEnabled: false });
  assert.equal((await app.request(path, { method, headers })).status, 204);
  assert.equal((await app.request(path, { method, headers })).status, 204);
  featureFlags.merge({ isTicketPurchaseEnabled: true });
  assert.equal((await app.request(ticketsPath, purchase)).status, 204);
  assert.deepEqual(await (await app.request(ticketsPath, { headers })).json(), { items: [] });
});
