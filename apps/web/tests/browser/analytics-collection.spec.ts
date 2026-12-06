import { expect, test } from '@playwright/test';

import { test as authenticatedTest } from './authenticatedTest';
import { holdRequests } from './holdRequests';
import { mockSearch } from './mockSearch';
import type { TrackAnalyticsEventBody } from '../../src/api/generated/catalog.schemas';


test('очередь ждёт сессию, а Enter и debounce передают поисковую фразу один раз', async ({
  page,
}) => {
  const events: TrackAnalyticsEventBody[] = [];
  const session = await holdRequests({ page, pattern: /\/api\/auth\/session$/ });
  await page.route('**/api/analytics/events', (route) => {
    events.push(route.request().postDataJSON());

    return route.fulfill({ status: 204 });
  });
  await mockSearch(page);
  await page.clock.install();
  await page.goto('/');
  await session.requested;
  const field = page.getByRole('searchbox');
  await field.fill('secret search phrase');
  await field.press('Enter');
  await field.press('Enter');
  await page.clock.runFor(650);
  expect(events).toHaveLength(0);
  session.release();
  await expect.poll(() => events.some(({ type }) => type === 'search_started')).toBe(true);

  await page.getByRole('button', { name: 'Clear search' }).click();
  await field.fill('secret search phrase');
  await page.clock.runFor(650);
  await expect.poll(() => events.filter(({ type }) => type === 'search_started').length).toBe(2);
  expect(
    events.filter(({ type }) => type === 'search_started').map(({ params }) => params),
  ).toEqual([
    { method: 'enter', query: 'secret search phrase' },
    { method: 'debounce', query: 'secret search phrase' },
  ]);
  expect(events.filter(({ type }) => type === 'app_opened')).toHaveLength(1);
  expect(events.filter(({ type }) => type === 'page_viewed')).toHaveLength(1);
  expect(events.filter(({ type }) => type === 'field_edited')).toHaveLength(2);
  expect(events.filter(({ type }) => type === 'search_cleared')).toHaveLength(1);
  expect(events.every(({ analyticsScope }) => analyticsScope === null)).toBe(true);
});

test('переход к защищённой странице гостем записывает только конечный экран', async ({ page }) => {
  const events: TrackAnalyticsEventBody[] = [];
  const subjects: string[] = [];
  await page.route('**/api/analytics/events', (route) => {
    events.push(route.request().postDataJSON());

    return route.fulfill({ status: 204 });
  });
  await page.route('**/api/analytics/subjects', (route) => {
    subjects.push(route.request().url());

    return route.fulfill({ status: 401 });
  });
  await page.goto('/admin/analytics');
  await expect(page).toHaveURL('/login');
  await expect
    .poll(() => events.map(({ type, params }) => ({ type, params })))
    .toEqual([
      { type: 'app_opened', params: {} },
      { type: 'page_viewed', params: { screen: 'login' } },
    ]);
  expect(subjects).toEqual([]);
  const email = page.getByRole('textbox', { name: 'Email address' });
  await email.fill('private-address@example.test');
  await email.fill('another-private-address@example.test');
  await expect.poll(() => events.filter(({ type }) => type === 'field_edited').length).toBe(1);
  expect(events.find(({ type }) => type === 'field_edited')?.params).toEqual({ field: 'email' });
  expect(JSON.stringify(events)).not.toContain('@example.test');
});

authenticatedTest('прокрутка панели не догружает скрытый поиск', async ({ page }) => {
  const pages: number[] = [];
  const events: TrackAnalyticsEventBody[] = [];
  await mockSearch(page);
  page.on('request', (request) => {
    const url = new URL(request.url());
    if (url.pathname === '/api/shows') {
      pages.push(Number(url.searchParams.get('page')));
    }
  });
  await page.route('**/api/analytics/events', (route) => {
    events.push(route.request().postDataJSON());

    return route.fulfill({ status: 204 });
  });
  await page.goto('/');
  await page.getByRole('searchbox').fill('night');
  await expect(page.getByRole('listitem')).toHaveCount(3);
  await page.getByRole('button', { name: 'More options' }).click();
  await page.getByRole('link', { name: 'Admin console' }).click();
  await expect(page.getByRole('heading', { name: 'Analytics', exact: true })).toBeVisible();
  await page.evaluate(() => window.dispatchEvent(new WheelEvent('wheel', { deltaY: 400 })));
  await page.getByRole('link', { name: 'Season One' }).click();
  await expect(page.getByRole('listitem')).toHaveCount(3);
  expect(pages).toEqual([1]);
  expect(events.filter(({ type }) => type === 'page_opened')).toHaveLength(0);
});
