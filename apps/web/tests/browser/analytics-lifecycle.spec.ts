import { expect, test } from '@playwright/test';

import { test as authenticatedTest } from './authenticatedTest';
import { mockSearch } from './mockSearch';
import { startFlagServer } from './startFlagServer';
import type {
  ListAnalyticsEvents200,
  ListAnalyticsSubjects200,
  TrackAnalyticsEventBody,
} from '../../src/api/generated/catalog.schemas';


authenticatedTest(
  'сбор различает клики в хедере, выбор жанра и переходы между страницами',
  async ({ page }) => {
    const events: TrackAnalyticsEventBody[] = [];
    await mockSearch(page);
    await page.route('**/api/analytics/events', (route) => {
      events.push(route.request().postDataJSON());

      return route.fulfill({ status: 204 });
    });
    await page.goto('/');
    await page.getByRole('button', { name: 'More options' }).click();
    await page.getByRole('button', { name: 'More options' }).click();
    await page.getByRole('link', { name: 'Favorites' }).click();
    await expect(page.getByRole('heading', { name: 'Favorites' })).toBeVisible();
    await page.getByRole('link', { name: 'Season One' }).click();
    await page.getByRole('searchbox').fill('night');
    await page.getByRole('button', { name: 'Drama', exact: true }).click();

    await expect
      .poll(() => events)
      .toEqual(
        expect.arrayContaining([
          expect.objectContaining({ type: 'app_opened' }),
          expect.objectContaining({ type: 'header_menu_clicked', params: { isOpen: true } }),
          expect.objectContaining({ type: 'header_menu_clicked', params: { isOpen: false } }),
          expect.objectContaining({ type: 'favorites_clicked' }),
          expect.objectContaining({ type: 'home_clicked' }),
          expect.objectContaining({ type: 'genre_filter_clicked', params: { genre: 'Drama' } }),
          expect.objectContaining({
            type: 'page_left',
            params: {
              screen: 'favorites',
              reason: 'navigation',
              sessionDurationMs: expect.any(Number),
            },
          }),
        ]),
      );
  },
);

test('выход со страницы доставляет длительность визита гостя и пользователя', async ({
  browser,
}) => {
  const server = await startFlagServer();
  const page = await browser.newPage({ baseURL: server.origin });
  const viewer = await browser.newPage({ baseURL: server.origin });
  const email = 'lifecycle@example.test';
  const subjects = '/api/analytics/subjects';

  async function checkDeparture(subjectId: string) {
    const response = await viewer.request.get(subjects + '/' + subjectId + '/events');
    const { items } = (await response.json()) as ListAnalyticsEvents200;

    return items.find((item) => item.type === 'page_left' && item.params.reason === 'pagehide');
  }

  try {
    await expect(await viewer.request.post('/api/auth/login', { data: { email } })).toBeOK();
    await page.goto('/');
    await expect(page.getByRole('link', { name: 'Sign in' })).toBeVisible();
    await page.goto('/api/health');
    const departure = {
      screen: 'search',
      reason: 'pagehide',
      sessionDurationMs: expect.any(Number),
    };
    await expect
      .poll(() => checkDeparture('guests'))
      .toMatchObject({
        context: { anonymous: true },
        params: departure,
      });

    await expect(await page.request.post('/api/auth/login', { data: { email } })).toBeOK();
    await page.goto('/');
    await expect(page.getByRole('banner').getByText(email)).toBeVisible();
    await page.goto('/api/health');
    const { items } = (await (
      await viewer.request.get(subjects)
    ).json()) as ListAnalyticsSubjects200;
    await expect
      .poll(() => checkDeparture(items[0].subjectId))
      .toMatchObject({
        context: { anonymous: false },
        params: departure,
      });
  } finally {
    await Promise.all([page.close(), viewer.close()]);
    await server.stop();
  }
});
