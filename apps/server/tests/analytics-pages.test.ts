import assert from 'node:assert/strict';
import test from 'node:test';

import { AnalyticsStore } from '../src/analytics';
import { createAnalyticsFixture, guestVisit } from './analytics/fixture';
import type { RecordedPageView } from './analytics/types';


void test('history pages keep a stable order and evidence received after opening is visible on reselect', async () => {
  const now = 1_800_000_000_000;
  const api = createAnalyticsFixture({
    analytics: new AnalyticsStore({ capacity: 5, now: () => now }),
  });
  const { cookie } = await api.login('viewer@example.test');
  const profile = (await api.readSubjects({ cookie })).items[0];
  const visits = [guestVisit(now + 1), guestVisit(now), guestVisit(now + 1), guestVisit(now + 2)];
  for (const body of visits) {
    assert.equal((await api.submit({ body })).status, 204);
  }
  const first = await api.readEvents({ cookie, limit: 2 });
  const cursor = first.nextCursor!;
  assert.ok(cursor);
  assert.deepEqual(
    first.items.map(({ eventId }) => eventId),
    [visits[1].eventId, visits[0].eventId],
  );

  const late = guestVisit(now - 20);
  assert.equal((await api.submit({ body: late })).status, 204);
  const second = await api.readEvents({ cookie, cursor, limit: 1 });
  assert.deepEqual(
    second.items.map(({ eventId }) => eventId),
    [visits[2].eventId],
  );
  const last = await api.readEvents({ cookie, cursor: second.nextCursor! });
  assert.deepEqual(
    last.items.map(({ eventId }) => eventId),
    [visits[3].eventId],
  );
  assert.equal(last.nextCursor, null);
  assert.equal((await api.readEvents({ cookie, limit: 1 })).items[0].eventId, late.eventId);
  assert.equal((await api.events({ cookie, subjectId: profile.subjectId })).status, 404);

  for (let index = 0; index < 3; index += 1) {
    assert.equal((await api.submit({ body: guestVisit(now - index) })).status, 204);
  }
  const filtered = await api.readEvents({ cookie, cursor });
  assert.deepEqual(
    filtered.items.map(({ eventId }) => eventId),
    [visits[3].eventId],
  );
  assert.equal((await api.submit({ body: guestVisit(now) })).status, 204);
  assert.deepEqual(await api.readEvents({ cookie, cursor }), { items: [], nextCursor: null });
});

void test('profile pages contain each profile once and reject mismatched cursors and limits', async () => {
  const api = createAnalyticsFixture();
  const { cookie } = await api.login('first@example.test');
  await api.login('second@example.test');
  await api.login('third@example.test');
  const all = await api.readSubjects({ cookie });
  const first = await api.readSubjects({ cookie, limit: 1 });
  const second = await api.readSubjects({ cookie, limit: 1, cursor: first.nextCursor! });
  const last = await api.readSubjects({ cookie, limit: 1, cursor: second.nextCursor! });
  assert.deepEqual([...first.items, ...second.items, ...last.items], all.items);
  assert.deepEqual([first.guests, second.guests, last.guests], Array(3).fill(all.guests));
  assert.equal(last.nextCursor, null);

  const now = Date.now();
  await api.submit({ body: guestVisit(now) });
  await api.submit({ body: guestVisit(now) });
  const guestCursor = (await api.readEvents({ cookie, limit: 1 })).nextCursor!;
  const wrongSubject = await api.events({
    cookie,
    cursor: guestCursor,
    subjectId: all.items[0].subjectId,
  });
  assert.equal(wrongSubject.status, 400);
  assert.equal((await api.subjects({ cookie, cursor: guestCursor })).status, 400);
  assert.equal((await api.events({ cookie, cursor: first.nextCursor! })).status, 400);
  assert.equal((await api.events({ cookie, cursor: guestCursor + 'f' })).status, 400);
  for (const limit of [0, 101, 1.5]) {
    assert.equal((await api.subjects({ cookie, limit })).status, 400);
    assert.equal((await api.events({ cookie, limit })).status, 400);
  }
  assert.equal((await api.subjects({ cookie, cursor: 'a'.repeat(513) })).status, 400);
});

void test('analytics retains a snapshot of recorded and returned events', () => {
  const now = 1_800_000_000_000;
  const store = new AnalyticsStore({ now: () => now });
  const event: RecordedPageView = {
    eventId: guestVisit(now).eventId,
    occurredAt: now,
    type: 'page_viewed',
    params: { screen: 'search' },
  };
  store.record({ email: null, event });
  event.params.screen = 'login';

  const first = store.listEvents({ subjectId: 'guests', limit: 1 }).items[0];
  assert.equal(first.type, 'page_viewed');
  assert.equal(first.params.screen, 'search');
  first.params.screen = 'favorites';

  const next = store.listEvents({ subjectId: 'guests', limit: 1 }).items[0];
  assert.deepEqual(next.params, { screen: 'search' });
});
