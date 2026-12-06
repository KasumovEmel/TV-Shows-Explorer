import assert from 'node:assert/strict';
import test from 'node:test';

import { createApp } from '../src/app';
import { ShowCatalog } from '../src/catalog';
import { FavoritesStore } from '../src/favorites';
import { requestLogin } from './requestLogin';


void test('login normalizes email, restores the user and revokes only the current session', async () => {
  const app = createApp({ catalog: new ShowCatalog(), favorites: new FavoritesStore() });

  const session = async (cookie = '') =>
    (await app.request('/api/auth/session', { headers: { cookie } })).json();

  const guest = { email: null, analyticsScope: null };
  assert.deepEqual(await session(), guest);
  for (const email of [undefined, '', '   ', 'invalid']) {
    const failure = await requestLogin({ app, email });
    assert.equal(failure.status, 400);
    assert.equal(failure.headers.get('set-cookie'), null);
  }
  const email = 'reader@example.test';
  const first = await requestLogin({ app, email: '  Reader@Example.TEST ' });
  assert.equal(first.status, 200);
  const firstProfile = await first.json();
  assert.equal(firstProfile.email, email);
  assert.match(firstProfile.analyticsScope, /^[a-f0-9-]{36}$/);
  const cookie = first.headers.get('set-cookie')!.split(';')[0];
  const secondResponse = await requestLogin({ app, email });
  const second = secondResponse.headers.get('set-cookie')!.split(';')[0];
  const secondProfile = await secondResponse.json();
  assert.equal(secondProfile.email, email);
  assert.notEqual(firstProfile.analyticsScope, secondProfile.analyticsScope);
  assert.deepEqual(await session(cookie), firstProfile);
  for (let i = 0; i < 2; i++) {
    const response = await app.request('/api/auth/logout', { method: 'POST', headers: { cookie } });
    assert.equal(response.status, 204);
    assert.match(response.headers.get('set-cookie')!, /Max-Age=0/);
    assert.deepEqual(await session(cookie), guest);
  }
  assert.deepEqual(await session(second), secondProfile);
});

void test('reading a session returns a detached identity without storage details', () => {
  const store = new FavoritesStore();
  const email = 'reader@example.test';
  const { token, analyticsScope } = store.login(email);
  const identity = store.session(token);
  assert.deepEqual(identity, { email, analyticsScope });
  assert.ok(identity);
  identity.email = 'other@example.test';
  assert.deepEqual(store.session(token), { email, analyticsScope });
});
