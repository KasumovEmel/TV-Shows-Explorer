import assert from 'node:assert/strict';
import test from 'node:test';

import { AnalyticsStore } from '../src/analytics';
import { FavoritesStore, sessionLifetimeSeconds } from '../src/favorites';
import { createAnalyticsFixture, guestVisit } from './analytics/fixture';


void test('analytics limits profile emails to the session-protected subject list', async () => {
  let time = Date.now();

  const now = () => time;

  const api = createAnalyticsFixture({ favorites: new FavoritesStore({ now }) });
  const alice = await api.login('First@example.test');
  const bob = await api.login('second@example.test');
  assert.equal((await api.submit({ body: guestVisit() })).status, 204);
  const a = await api.readSubjects({ cookie: alice.cookie });
  assert.deepEqual(await api.readSubjects({ cookie: bob.cookie }), a);
  const expectedEmails = new Set(['first@example.test', 'second@example.test']);
  assert.deepEqual(new Set(a.items.map(({ email }) => email)), expectedEmails);
  assert.deepEqual(a.guests, { subjectId: 'guests', eventCount: 1 });
  const subjectId = a.items[0].subjectId;
  const readRoutes = ['subjects', 'subjects/' + subjectId + '/events'];

  for (const route of readRoutes) {
    const url = '/api/analytics/' + route;
    for (const method of ['POST', 'PUT', 'PATCH', 'DELETE']) {
      assert.equal(
        (await api.app.request(url, { method, headers: { cookie: bob.cookie } })).status,
        404,
      );
    }
    const ok = await api.app.request(url, { headers: { cookie: alice.cookie } });
    assert.equal(ok.status, 200);
    assert.equal(ok.headers.get('cache-control'), 'private, no-store');
    const privateFields = route === 'subjects' ? /scope|sequence/i : /email|@|scope|sequence/i;
    assert.doesNotMatch(await ok.text(), privateFields);
  }
  const unknown = await api.events({ cookie: bob.cookie, subjectId: 'a'.repeat(64) });
  assert.equal(unknown.status, 404);
  assert.equal(unknown.headers.get('cache-control'), 'private, no-store');
  assert.equal((await api.logout(bob.cookie)).status, 204);
  time += sessionLifetimeSeconds * 1000;

  for (const route of readRoutes) {
    for (const cookie of ['', alice.cookie, bob.cookie]) {
      const request = await api.app.request('/api/analytics/' + route, { headers: { cookie } });
      assert.equal(request.status, 401);
      assert.equal(request.headers.get('cache-control'), 'private, no-store');
      assert.deepEqual(await request.json(), { code: 'unauthorized', message: 'Login required' });
    }
  }

  const restarted = createAnalyticsFixture();
  const newViewer = await restarted.login('reader@example.test');
  assert.deepEqual(await restarted.readEvents({ cookie: newViewer.cookie }), {
    items: [],
    nextCursor: null,
  });
  assert.equal((await restarted.events({ cookie: newViewer.cookie, subjectId })).status, 404);
});

void test('analytics groups normalized accounts and keeps events bound to their original context', async () => {
  let time = Date.now();

  const now = () => time;

  const api = createAnalyticsFixture({
    analytics: new AnalyticsStore({ now }),
    favorites: new FavoritesStore({ now }),
  });
  const guests = [guestVisit(time), guestVisit(time)];
  for (const body of guests) {
    assert.equal((await api.submit({ body })).status, 204);
  }

  const first = await api.login('  Reader@Example.TEST  ');
  const second = await api.login('reader@example.test');
  const observer = await api.login('observer@example.test');
  const context = { email: 'reader@example.test', anonymous: false };
  const a = { ...guestVisit(time), analyticsScope: first.analyticsScope, context };
  const b = { ...guestVisit(time), analyticsScope: second.analyticsScope, context };
  assert.equal((await api.submit({ body: a, cookie: first.cookie })).status, 204);
  assert.equal((await api.submit({ body: b, cookie: second.cookie })).status, 204);
  const stale = { ...guestVisit(time), analyticsScope: first.analyticsScope, context };
  for (const cookie of [second.cookie, observer.cookie, '']) {
    assert.equal((await api.submit({ body: stale, cookie })).status, 204);
  }
  assert.equal((await api.submit({ body: guestVisit(time), cookie: observer.cookie })).status, 204);
  assert.equal((await api.logout(first.cookie)).status, 204);
  assert.equal((await api.submit({ body: stale, cookie: first.cookie })).status, 204);

  const initialSubjects = await api.readSubjects({ cookie: observer.cookie });
  assert.deepEqual(
    initialSubjects.items.map(({ eventCount }) => eventCount).sort((a, b) => a - b),
    [1, 5],
  );
  const subject = initialSubjects.items.find(({ eventCount }) => eventCount === 5)!;
  time += sessionLifetimeSeconds * 1000;
  assert.equal(
    (
      await api.submit({
        body: { ...stale, analyticsScope: second.analyticsScope },
        cookie: second.cookie,
      })
    ).status,
    204,
  );
  const viewer = await api.login('observer@example.test');
  const timeline = await api.readEvents({ cookie: viewer.cookie, subjectId: subject.subjectId });
  assert.deepEqual(
    timeline.items.map(({ type }) => type),
    ['login_succeeded', 'login_succeeded', 'page_viewed', 'page_viewed', 'logout_succeeded'],
  );
  assert.deepEqual(
    (await api.readEvents({ cookie: viewer.cookie })).items.map(({ eventId }) => eventId),
    guests.map(({ eventId }) => eventId),
  );
});
