import assert from 'node:assert/strict';
import test from 'node:test';

import { createApp } from '../src/app';
import { ShowCatalog } from '../src/catalog';
import { FavoritesStore } from '../src/favorites';


await test('CSP сохраняет только директиву и ограничивает размер отчёта', async (t) => {
  const warn = t.mock.method(console, 'warn', () => {});
  const app = createApp({ catalog: new ShowCatalog(), favorites: new FavoritesStore() });
  const headers = { 'Content-Type': 'application/csp-report' };

  const send = (body: string) => app.request('/api/csp-reports', { method: 'POST', headers, body });

  const report = { 'effective-directive': 'img-src', 'document-uri': 'https://example.test/' };
  assert.equal((await send('invalid')).status, 400);
  assert.equal((await send('{}')).status, 400);
  assert.equal((await send('x'.repeat(17000))).status, 413);
  assert.equal((await send(JSON.stringify({ 'csp-report': report }))).status, 204);
  assert.deepEqual(
    warn.mock.calls.map((call) => call.arguments),
    [['CSP report:', 'img-src']],
  );
});
