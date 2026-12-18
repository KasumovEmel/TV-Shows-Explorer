import assert from 'node:assert/strict';
import test from 'node:test';

import { createApp } from '../src/app';
import { ShowCatalog } from '../src/catalog';
import { FavoritesStore, sessionLifetimeSeconds } from '../src/favorites';
import { FeatureFlags } from '../src/featureFlags';
import { requestLogin } from './requestLogin';


const path = '/api/feature-flags';
const json = { 'Content-Type': 'application/json' };

async function setup(now = Date.now) {
  const app = createApp({
    catalog: new ShowCatalog(),
    favorites: new FavoritesStore({ now }),
    featureFlags: new FeatureFlags({ first: false, second: true }),
  });
  const login = await requestLogin({ app, email: 'viewer@example.test' });
  const headers = { ...json, cookie: login.headers.get('set-cookie')!.split(';')[0] };

  function patch(body: unknown) {
    return app.request(path, { method: 'PATCH', headers, body: JSON.stringify(body) });
  }

  async function connect() {
    const response = await app.request(path + '/events');
    assert.match(response.headers.get('Content-Type')!, /text\/event-stream/);

    return response.body!.getReader();
  }

  return { app, patch, headers, connect };
}

async function snapshot(reader: ReadableStreamDefaultReader<Uint8Array>) {
  const { value, done } = await reader.read();
  assert.equal(done, false);
  const frame = new TextDecoder().decode(value);
  assert.match(frame, /^data: .*\n\n$/);

  return JSON.parse(frame.slice(6));
}

await test('любой вошедший пользователь меняет общие флаги до выхода или истечения сессии', async () => {
  let time = Date.now();
  const { app, patch } = await setup(() => time);
  const options = { method: 'PATCH', body: '{"first":true}', headers: json };
  const guest = await app.request(path, options);
  assert.equal(guest.status, 401);
  assert.equal(guest.headers.has('WWW-Authenticate'), false);
  assert.deepEqual(await (await patch({})).json(), { first: false, second: true });
  assert.equal((await patch({ first: true })).status, 200);
  const other = await requestLogin({ app, email: 'another@example.test' });
  const cookie = other.headers.get('set-cookie')!.split(';')[0];
  const headers = { ...json, cookie };
  const response = await app.request(path, { ...options, headers, body: '{"second":false}' });
  assert.deepEqual(await response.json(), { first: true, second: false });
  await app.request('/api/auth/logout', { method: 'POST', headers: { cookie } });
  assert.equal((await app.request(path, { ...options, headers })).status, 401);
  time += sessionLifetimeSeconds * 1000;
  assert.equal((await patch({ first: false })).status, 401);
});

await test('запись флагов принимает только JSON и отклоняет запросы с чужого сайта', async () => {
  const { app, headers } = await setup();
  const options = { method: 'PATCH', body: '{}' };
  const foreign = { ...headers, 'Sec-Fetch-Site': 'cross-site' };
  assert.equal((await app.request(path, { ...options, headers: foreign })).status, 403);
  assert.equal((await app.request(path + '/first/set?value=true', { headers })).status, 404);
  const text = { ...headers, 'Content-Type': 'text/plain' };
  assert.equal((await app.request(path, { ...options, headers: text })).status, 415);
  assert.equal((await app.request(path, { ...options, headers, body: '{' })).status, 400);
});

await test('ошибка в любом поле отклоняет весь пакет', async () => {
  const { patch } = await setup();
  for (const body of [null, [], true, { first: true, second: 'false' }, { nested: {} }]) {
    assert.equal((await patch(body)).status, 400);
  }
  const current = await patch({});
  assert.equal(current.status, 200);
  assert.equal(current.headers.get('cache-control'), 'private, no-store');
  assert.deepEqual(await current.json(), { first: false, second: true });
});

await test('PATCH объединяет ключи и рассылает один полный снимок на изменение', async () => {
  const { patch, connect } = await setup();
  const readers = await Promise.all([connect(), connect()]);
  const merged = { first: true, second: true, third: false };
  try {
    for (const reader of readers) {
      assert.deepEqual(await snapshot(reader), { first: false, second: true });
    }
    const changes = { first: true, third: false };
    assert.deepEqual(await (await patch(changes)).json(), merged);
    await patch(changes);
    await patch({});
    await patch({ second: false });
    for (const reader of readers) {
      assert.deepEqual(await snapshot(reader), merged);
      assert.deepEqual(await snapshot(reader), { ...merged, second: false });
    }
  } finally {
    await Promise.all(readers.map((reader) => reader.cancel()));
  }
  const reconnected = await connect();
  try {
    assert.deepEqual(await snapshot(reconnected), { ...merged, second: false });
  } finally {
    await reconnected.cancel();
  }
});
