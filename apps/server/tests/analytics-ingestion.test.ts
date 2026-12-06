import assert from 'node:assert/strict';
import test from 'node:test';

import { AnalyticsStore } from '../src/analytics';
import { createAnalyticsFixture, guestVisit } from './analytics/fixture';


void test('analytics validates event context and keeps search queries out of shared history', async () => {
  const api = createAnalyticsFixture();
  const email = 'collector@example.test';
  const { cookie, analyticsScope } = await api.login(email);
  const profileContext = { email, anonymous: false };
  const base = guestVisit();
  const invalid = [
    { ...base, eventId: 'not-an-id' },
    { ...base, occurredAt: -1 },
    { ...base, occurredAt: 0.1 },
    { ...base, occurredAt: '2026-01-01' },
    { ...base, occurredAt: 8640000000000001 },
    { ...base, analyticsScope: 'not-a-scope' },
    { ...base, subjectId: 'someone-else' },
    { ...base, params: { ...base.params, email: 'private@example.test' } },
    { ...base, type: 'search_started', params: { method: 'enter', query: 'x'.repeat(401) } },
    { ...base, type: 'search_started', params: { method: 'enter', query: '' } },
    { ...base, context: undefined },
    { ...base, context: { anonymous: false } },
    { ...base, context: { email: '', anonymous: true, extra: 'unexpected' } },
    { ...base, analyticsScope, context: { email: 'other@example.test', anonymous: false } },
    { ...base, analyticsScope, context: { email, anonymous: true } },
    { ...base, type: 'search_cleared', params: { extra: 'unexpected' } },
    { ...base, type: 'field_edited', params: { field: 'password' } },
    { ...base, type: 'page_opened', params: { page: 0, method: 'scroll' } },
    { ...base, type: 'favorite_clicked', params: { showId: 1, action: 'add' } },
    { ...base, type: 'favorite_clicked', params: { showId: '1'.repeat(17), action: 'add' } },
    { ...base, type: 'genre_changed', params: { genre: 'invented text' } },
    { ...base, type: 'unexpected' },
    { ...base, analyticsScope, type: 'login_succeeded', params: {} },
    { ...base, analyticsScope, type: 'logout_succeeded', params: {} },
    { ...base, analyticsScope, type: 'favorite_changed', params: { showId: '1', action: 'add' } },
    JSON.parse(JSON.stringify(base).replace(/}$/, ',"__proto__":{}}')),
  ];
  for (const body of invalid) {
    const response = await api.submit({ body, cookie });
    assert.equal(response.status, 400, JSON.stringify(body));
    assert.equal((await response.json()).code, 'invalid_input');
  }
  assert.equal((await api.submit({ body: base })).status, 204);
  assert.equal((await api.submit({ body: { ...base, context: profileContext } })).status, 400);
  const allowed = {
    ...base,
    type: 'genre_changed',
    params: { genre: 'other' },
    analyticsScope,
    context: profileContext,
  };
  assert.equal((await api.submit({ body: allowed, cookie })).status, 204);
  const search = {
    ...guestVisit(),
    type: 'search_started',
    params: { method: 'enter', query: 'private words' },
    analyticsScope,
    context: profileContext,
  };
  assert.equal((await api.submit({ body: search, cookie })).status, 204);

  const { items } = await api.readSubjects({ cookie });
  assert.equal(items.length, 1);
  const profile = await api.readEvents({ cookie, subjectId: items[0].subjectId });
  assert.deepEqual(profile.items.map(({ type }) => type).sort(), [
    'genre_changed',
    'login_succeeded',
    'search_started',
  ]);
  assert.deepEqual(profile.items.find(({ type }) => type === 'search_started')?.params, {
    method: 'enter',
  });
  assert.ok(profile.items.every(({ context }) => !context.anonymous));
  assert.doesNotMatch(JSON.stringify(profile), /collector@example.test|"email"/);
  const guest = (await api.readEvents({ cookie })).items[0];
  assert.equal(guest.eventId, base.eventId);
  assert.equal(guest.context.anonymous, true);
});

void test('analytics bounds the request body and uses server time outside the allowed skew', async () => {
  const now = 1_800_000_000_000;
  const api = createAnalyticsFixture({ analytics: new AnalyticsStore({ now: () => now }) });
  const { cookie } = await api.login('reader@example.test');
  const oversized = ' '.repeat(2050);
  assert.equal((await api.submit({ body: '{"missing":' })).status, 400);
  const wrongMedia = await api.submit({
    body: guestVisit(now),
    headers: { 'content-type': 'text/plain' },
  });
  assert.equal(wrongMedia.status, 415);
  assert.equal((await wrongMedia.json()).code, 'unsupported_media_type');
  const largeBody = await api.submit({ body: oversized });
  assert.equal(largeBody.status, 413);
  assert.equal((await largeBody.json()).code, 'payload_too_large');
  assert.equal(
    (await api.submit({ body: oversized, headers: { 'content-length': '2050' } })).status,
    413,
  );
  assert.equal((await api.submit({ body: guestVisit(now - 300_001) })).status, 204);
  const boundary = guestVisit(now + 300_000);
  assert.equal((await api.submit({ body: boundary })).status, 204);
  assert.equal(
    (await api.submit({ body: { ...boundary, eventId: boundary.eventId.toUpperCase() } })).status,
    204,
  );

  const { items } = await api.readEvents({ cookie });
  assert.deepEqual(
    items.map(({ occurredAt }) => occurredAt),
    [now, boundary.occurredAt],
  );
});
