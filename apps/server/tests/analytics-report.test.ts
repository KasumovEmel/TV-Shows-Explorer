import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import test from 'node:test';

import { AnalyticsStore } from '../src/analytics';
import { createAnalyticsFixture, guestVisit } from './analytics/fixture';


void test('analytics reports aggregate UTC dates, audience and event details behind the session guard', async () => {
  let now = Date.parse('2026-03-01T23:59:59Z');
  const analytics = new AnalyticsStore({ now: () => now });
  const api = createAnalyticsFixture({ analytics });
  const { cookie, analyticsScope } = await api.login('reports@example.test');
  const searches =
    '/api/analytics/report?metric=searches&period=custom&groupBy=day&audience=guests';
  const days = '&from=2026-03-01&to=2026-03-02';
  assert.equal((await api.app.request(searches + days)).status, 401);
  assert.equal(
    (await api.app.request(searches + '&from=2026-02-31&to=2026-03-02', { headers: { cookie } }))
      .status,
    400,
  );
  const guest = {
    ...guestVisit(now),
    type: 'search_started',
    params: { method: 'enter', query: 'private words' },
  };
  assert.equal((await api.submit({ body: guest })).status, 204);
  now += 1_000;
  const account = {
    ...guest,
    eventId: randomUUID(),
    occurredAt: now,
    analyticsScope,
    context: { email: 'reports@example.test', anonymous: false },
    params: { method: 'debounce', query: 'other private words' },
  };
  assert.equal((await api.submit({ body: account, cookie })).status, 204);
  const response = await api.app.request(searches + days + '&detail=enter', {
    headers: { cookie },
  });
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('cache-control'), 'private, no-store');
  assert.deepEqual(await response.json(), {
    total: 1,
    sampleCount: 1,
    rows: [
      { key: '2026-03-01', value: 1, sampleCount: 1 },
      { key: '2026-03-02', value: 0, sampleCount: 0 },
    ],
  });
  const breakdown = await api.app.request(
    '/api/analytics/report?metric=searches&period=week&groupBy=audience&audience=all',
    { headers: { cookie } },
  );
  assert.deepEqual(await breakdown.json(), {
    total: 2,
    sampleCount: 2,
    rows: [
      { key: 'guests', value: 1, sampleCount: 1 },
      { key: 'accounts', value: 1, sampleCount: 1 },
    ],
  });
});

void test('duration reports calculate medians from pagehide events and leave missing days empty', () => {
  const now = Date.parse('2026-03-02T18:00:00Z');
  const analytics = new AnalyticsStore({ now: () => now });
  for (const [reason, sessionDurationMs] of [
    ['pagehide', 2000],
    ['pagehide', 4000],
    ['navigation', 90_000],
  ] as const) {
    analytics.record({
      email: null,
      event: {
        eventId: randomUUID(),
        occurredAt: now,
        type: 'page_left',
        params: { screen: 'search', reason, sessionDurationMs },
      },
    });
  }
  const result = analytics.report({
    metric: 'duration',
    period: 'custom',
    from: '2026-03-01',
    to: '2026-03-02',
    groupBy: 'day',
    audience: 'all',
  });
  assert.deepEqual(result, {
    total: 3,
    sampleCount: 2,
    rows: [
      { key: '2026-03-01', value: null, sampleCount: 0 },
      { key: '2026-03-02', value: 3, sampleCount: 2 },
    ],
  });
});
