import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';

import { createApp } from '../../src/app';
import { ShowCatalog } from '../../src/catalog';
import { FavoritesStore } from '../../src/favorites';
import { requestLogin } from '../requestLogin';
import type {
  ListAnalyticsEvents200,
  ListAnalyticsSubjects200,
  ListAnalyticsSubjectsParams,
  Login200,
  TrackAnalyticsEventBody,
} from '../../src/generated/routes.schemas';
import type {
  AnalyticsEventsOptions,
  AnalyticsFixtureOptions,
  AnalyticsSessionFixture,
  AnalyticsSubjectsOptions,
  FavoriteMutationOptions,
  SubmitAnalyticsOptions,
} from './types';


const root = '/api/analytics';

export function createAnalyticsFixture(options: AnalyticsFixtureOptions = {}) {
  const app = createApp({
    catalog: new ShowCatalog(),
    favorites: new FavoritesStore(),
    ...options,
  });

  async function login(email: string): Promise<AnalyticsSessionFixture> {
    const response = await requestLogin({ app, email });
    assert.equal(response.status, 200);
    const profile: Login200 = await response.json();

    return {
      cookie: response.headers.get('set-cookie')!.split(';')[0],
      analyticsScope: profile.analyticsScope,
    };
  }

  function logout(cookie: string) {
    return app.request('/api/auth/logout', { method: 'POST', headers: { cookie } });
  }

  function submit({ body, cookie = '', headers }: SubmitAnalyticsOptions) {
    return app.request(root + '/events', {
      method: 'POST',
      headers: { cookie, 'content-type': 'application/json', ...headers },
      body: typeof body === 'string' ? body : JSON.stringify(body),
    });
  }

  function subjects({ cookie = '', ...params }: AnalyticsSubjectsOptions = {}) {
    return app.request(root + '/subjects' + query(params), { headers: { cookie } });
  }

  function events({ cookie = '', subjectId = 'guests', ...params }: AnalyticsEventsOptions = {}) {
    return app.request(root + '/subjects/' + subjectId + '/events' + query(params), {
      headers: { cookie },
    });
  }

  async function readSubjects(input: AnalyticsSubjectsOptions): Promise<ListAnalyticsSubjects200> {
    const response = await subjects(input);
    assert.equal(response.status, 200);

    return await response.json();
  }

  async function readEvents(input: AnalyticsEventsOptions): Promise<ListAnalyticsEvents200> {
    const response = await events(input);
    assert.equal(response.status, 200);

    return await response.json();
  }

  function favorite({ cookie, method, showId = '1' }: FavoriteMutationOptions) {
    return app.request('/api/favorites/' + showId, { method, headers: { cookie } });
  }

  return { app, login, logout, submit, subjects, events, readSubjects, readEvents, favorite };
}

export function guestVisit(occurredAt = Date.now()): TrackAnalyticsEventBody {
  return {
    eventId: randomUUID(),
    occurredAt,
    analyticsScope: null,
    context: { email: '', anonymous: true },
    type: 'page_viewed',
    params: { screen: 'search' },
  };
}

function query({ cursor, limit }: ListAnalyticsSubjectsParams) {
  const params = new URLSearchParams();
  if (limit !== undefined) {
    params.set('limit', String(limit));
  }
  if (cursor !== undefined) {
    params.set('cursor', cursor);
  }
  const value = params.toString();

  return value ? '?' + value : '';
}
