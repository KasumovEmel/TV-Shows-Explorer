import { expect, test } from '@playwright/test';

import { mockSearch, searchRoute } from './mockSearch';
import { startFlagServer } from './startFlagServer';
import type { TrackAnalyticsEventBody } from '../../src/api/generated/catalog.schemas';


test('записывает только открытые страницы и явный повтор после ошибки подгрузки', async ({
  page,
}) => {
  const events: TrackAnalyticsEventBody[] = [];
  let attempts = 0;
  await mockSearch(page);
  await page.route(searchRoute, async (route) => {
    if (new URL(route.request().url()).searchParams.get('page') === '3' && ++attempts === 1) {
      await route.fulfill({ status: 502 });
    } else {
      await route.fallback();
    }
  });
  await page.route('**/api/analytics/events', (route) => {
    events.push(route.request().postDataJSON());

    return route.fulfill({ status: 204 });
  });
  await page.goto('/');
  await expect(page.getByRole('link', { name: 'Sign in' })).toBeVisible();
  await page.getByRole('searchbox').fill('night');
  await page.getByRole('link', { name: 'Page 3' }).press('Enter');
  await expect(page.getByRole('listitem')).toHaveCount(6);
  expect(events.filter(({ type }) => type === 'page_opened')).toHaveLength(0);
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.getByRole('list', { name: 'Page 3' })).toBeFocused();
  await page.getByRole('link', { name: 'Page 1' }).press('Enter');
  await expect(page.getByRole('list', { name: 'Page 1' })).toBeFocused();

  const pageEvents = () =>
    events
      .filter(({ type }) => type === 'page_opened' || type === 'search_retried')
      .map(({ type, params }) => ({ type, params }));

  await expect.poll(pageEvents).toEqual([
    { type: 'search_retried', params: { area: 'pagination' } },
    { type: 'page_opened', params: { page: 3, method: 'number' } },
    { type: 'page_opened', params: { page: 1, method: 'number' } },
  ]);
  await expect
    .poll(() =>
      events.filter(({ type }) => type === 'pagination_clicked').map(({ params }) => params),
    )
    .toEqual([{ page: 3 }, { page: 1 }]);
});

test('панель использует локальный вид вкладки, а соседняя вкладка продолжает получать SSE', async ({
  browser,
  playwright,
}) => {
  const server = await startFlagServer();
  const context = await browser.newContext({ baseURL: server.origin, reducedMotion: 'reduce' });
  const admin = await playwright.request.newContext({
    baseURL: server.origin,
    httpCredentials: { ...server.credentials, send: 'always' },
  });
  try {
    const page = await context.newPage();
    const sibling = await context.newPage();
    await expect(
      await page.request.post('/api/auth/login', { data: { email: 'view@example.test' } }),
    ).toBeOK();
    await page.goto('/');
    await page.getByRole('button', { name: 'More options' }).press('Enter');
    await page.getByRole('switch', { name: 'Poster grid' }).press('Space');
    await page.getByRole('link', { name: 'Admin console' }).press('Enter');
    const cards = page.locator('main ul[data-layout]');
    await expect(cards).toHaveAttribute('data-layout', 'poster');
    const guests = page.getByRole('button', { name: 'Guests' });
    await guests.press('Enter');
    await expect(page.getByRole('heading', { name: 'Activity for Guests' })).toBeVisible();

    await sibling.goto('/admin/analytics');
    const siblingCards = sibling.locator('main ul[data-layout]');
    await expect(siblingCards).toHaveAttribute('data-layout', 'classic');

    const setFlag = (value: boolean) =>
      admin.patch('/api/feature-flags', { data: { isShowCardV2Enabled: value } });

    await expect(await setFlag(true)).toBeOK();
    await expect(siblingCards).toHaveAttribute('data-layout', 'poster');
    await expect(await setFlag(false)).toBeOK();
    await expect(siblingCards).toHaveAttribute('data-layout', 'classic');
    await expect(cards).toHaveAttribute('data-layout', 'poster');
    await expect(guests).toBeFocused();
    await expect(guests).toHaveAttribute('aria-pressed', 'true');

    await page.getByRole('link', { name: 'Favorites' }).click();
    await page.getByRole('button', { name: 'More options' }).press('Enter');
    await expect(page.getByRole('switch', { name: 'Poster grid' })).toBeChecked();
    await page.getByRole('link', { name: 'Admin console' }).click();
    await expect(cards).toHaveAttribute('data-layout', 'poster');
    await page.reload();
    await expect(cards).toHaveAttribute('data-layout', 'classic');
  } finally {
    await Promise.all([context.close(), admin.dispose()]);
    await server.stop();
  }
});
