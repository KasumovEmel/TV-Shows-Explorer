import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import test from 'node:test';

import { createApp } from '../src/app';
import { ShowCatalog } from '../src/catalog';
import { FavoritesStore } from '../src/favorites';
import { FeatureFlags } from '../src/featureFlags';


const path = '/api/feature-flags';

function setup() {
  const flagAdmin = { username: 'tester', password: randomUUID() };
  const app = createApp({
    catalog: new ShowCatalog(),
    favorites: new FavoritesStore(),
    featureFlags: new FeatureFlags({ first: false, second: true }),
    flagAdmin,
  });
  const auth =
    'Basic ' + Buffer.from(flagAdmin.username + ':' + flagAdmin.password).toString('base64');
  const headers = { Authorization: auth, 'Content-Type': 'application/json' };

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

await test('запись конфига требует настроенных учётных данных и PATCH с JSON', async () => {
  const { app, headers } = setup();
  const closed = createApp({ catalog: new ShowCatalog(), favorites: new FavoritesStore() });
  const options = { method: 'PATCH', body: '{}' };
  assert.equal((await closed.request(path, options)).status, 503);
  const challenge = await app.request(path, options);
  assert.equal(challenge.status, 401);
  assert.match(challenge.headers.get('WWW-Authenticate')!, /Basic/);
  const foreign = { ...headers, 'Sec-Fetch-Site': 'cross-site' };
  assert.equal((await app.request(path, { ...options, headers: foreign })).status, 403);
  assert.equal((await app.request(path + '/first/set?value=true', { headers })).status, 404);
  const text = { ...headers, 'Content-Type': 'text/plain' };
  assert.equal((await app.request(path, { ...options, headers: text })).status, 415);
  assert.equal((await app.request(path, { ...options, headers, body: '{' })).status, 400);
});

await test('ошибка в любом поле отклоняет весь пакет', async () => {
  const { patch } = setup();
  for (const body of [null, [], true, { first: true, second: 'false' }, { nested: {} }]) {
    assert.equal((await patch(body)).status, 400);
  }
  const current = await patch({});
  assert.equal(current.status, 200);
  assert.equal(current.headers.get('cache-control'), 'no-store');
  assert.deepEqual(await current.json(), { first: false, second: true });
});

await test('PATCH объединяет ключи и рассылает один полный снимок на изменение', async () => {
  const { patch, connect } = setup();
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
