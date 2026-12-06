import assert from 'node:assert/strict';
import test from 'node:test';

import { AnalyticsStore } from '../src/analytics';
import { ShowCatalog } from '../src/catalog';
import { FavoritesStore, sessionLifetimeSeconds } from '../src/favorites';
import { createAnalyticsFixture } from './analytics/fixture';
import { requestLogin } from './requestLogin';
import type { Show } from '../src/generated/routes.schemas';


const show = { id: '1', originalTitle: 'First episode', genres: [] };

void test('confirmed analytics follows actual login, logout and favorite mutations', async () => {
  const pending = Promise.withResolvers<Show>();
  const bothStarted = Promise.withResolvers<void>();
  let requests = 0;
  const catalog = new ShowCatalog();
  catalog.byId = () => {
    requests += 1;
    if (requests === 2) {
      bothStarted.resolve();
    }

    return pending.promise;
  };
  const api = createAnalyticsFixture({ catalog });
  assert.equal((await requestLogin({ app: api.app, email: 'bad email' })).status, 400);
  const { cookie } = await api.login('mutator@example.test');
  const profile = (await api.readSubjects({ cookie })).items[0];
  const a = api.favorite({ cookie, method: 'PUT' });
  const b = api.favorite({ cookie, method: 'PUT' });
  await bothStarted.promise;
  pending.resolve(show);
  for (const response of await Promise.all([a, b])) {
    assert.equal(response.status, 204);
  }
  assert.deepEqual(await (await api.favorite({ cookie, method: 'DELETE' })).json(), { items: [] });
  assert.deepEqual(await (await api.favorite({ cookie, method: 'DELETE' })).json(), { items: [] });
  assert.equal((await api.logout(cookie)).status, 204);
  assert.equal((await api.logout(cookie)).status, 204);

  const observer = await api.login('observer@example.test');
  const timeline = await api.readEvents({ cookie: observer.cookie, subjectId: profile.subjectId });
  assert.deepEqual(
    timeline.items.map(({ type, params }) => ({ type, params })),
    [
      { type: 'login_succeeded', params: {} },
      { type: 'favorite_changed', params: { action: 'add', showId: '1' } },
      { type: 'favorite_changed', params: { action: 'remove', showId: '1' } },
      { type: 'logout_succeeded', params: {} },
    ],
  );
  assert.equal((await api.readSubjects({ cookie: observer.cookie })).items.length, 2);
});

void test('favorite mutation that expires during catalog loading has no confirmation', async () => {
  const pending = Promise.withResolvers<Show>();
  const started = Promise.withResolvers<void>();
  let now = Date.now();

  const clock = () => now;

  const catalog = new ShowCatalog();
  catalog.byId = () => {
    started.resolve();

    return pending.promise;
  };
  const api = createAnalyticsFixture({
    catalog,
    analytics: new AnalyticsStore({ now: clock }),
    favorites: new FavoritesStore({ now: clock }),
  });
  const { cookie } = await api.login('expired@example.test');
  const profile = (await api.readSubjects({ cookie })).items[0];
  const save = api.favorite({ cookie, method: 'PUT' });
  await started.promise;
  now += sessionLifetimeSeconds * 1000;
  pending.resolve(show);
  assert.equal((await save).status, 401);

  const observer = await api.login('observer@example.test');
  const timeline = await api.readEvents({ cookie: observer.cookie, subjectId: profile.subjectId });
  assert.deepEqual(
    timeline.items.map(({ type }) => type),
    ['login_succeeded'],
  );
});

void test('a failed analytics write preserves the normal business responses', async (t) => {
  const analytics = new AnalyticsStore();
  t.mock.method(analytics, 'recordConfirmed', () => {
    throw new Error('test write failure');
  });
  const warnings = t.mock.method(console, 'warn', () => {});
  const catalog = new ShowCatalog();
  catalog.byId = async () => show;
  const api = createAnalyticsFixture({ analytics, catalog });
  const { cookie } = await api.login('untracked@example.test');
  assert.equal((await api.favorite({ cookie, method: 'PUT' })).status, 204);
  assert.deepEqual(
    await (await api.app.request('/api/favorites', { headers: { cookie } })).json(),
    {
      items: [show],
    },
  );
  const removed = await api.favorite({ cookie, method: 'DELETE' });
  assert.equal(removed.status, 200);
  assert.deepEqual(await removed.json(), { items: [] });
  assert.deepEqual(await api.readSubjects({ cookie }), {
    items: [],
    guests: { subjectId: 'guests', eventCount: 0 },
    nextCursor: null,
  });
  assert.equal((await api.logout(cookie)).status, 204);
  assert.equal(warnings.mock.callCount(), 4);
});
