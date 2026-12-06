import { expect, test } from '@playwright/test';
import { randomUUID } from 'node:crypto';

import { startFlagServer } from './startFlagServer';
import type {
  ListAnalyticsEvents200,
  ListAnalyticsSubjects200,
  TrackAnalyticsEventBody,
} from '@/api/generated/catalog.schemas';


test('аналитика показывает цепочку действий гостя и пользователя в другом браузерном контексте', async ({
  browser,
}) => {
  const server = await startFlagServer();
  const page = await browser.newPage({ baseURL: server.origin });
  const viewer = await browser.newPage({ baseURL: server.origin });
  const email = randomUUID() + '@example.test';
  const subjects = '/api/analytics/subjects';

  function collectEvent(type: TrackAnalyticsEventBody['type']) {
    return page.waitForResponse(
      (response) =>
        response.url().endsWith('/api/analytics/events') &&
        response.request().postDataJSON()?.type === type,
    );
  }

  try {
    await page.goto('/');
    await expect(page.getByRole('link', { name: 'Sign in' })).toBeVisible();
    const search = page.getByRole('searchbox');
    const guestSearch = collectEvent('search_started');
    await search.fill('night');
    await search.press('Enter');
    expect((await guestSearch).status()).toBe(204);
    await expect(page.getByRole('heading', { name: 'Night Flight' })).toBeVisible();

    const guestPage = collectEvent('page_opened');
    await page.getByRole('link', { name: 'Page 3', exact: true }).press('Enter');
    const paging = await guestPage;
    expect(paging.status()).toBe(204);
    expect(paging.request().postDataJSON().params).toEqual({ page: 3, method: 'number' });
    expect(paging.request().postDataJSON().context).toEqual({ email: '', anonymous: true });

    await page.getByRole('link', { name: 'Sign in' }).click();
    await page.getByRole('textbox', { name: 'Email address' }).fill(email);
    await page.getByRole('button', { name: 'Sign in', exact: true }).click();
    await expect(page.getByRole('banner').getByText(email, { exact: true })).toBeVisible();

    const favorite = collectEvent('favorite_clicked');
    await page.getByRole('button', { name: 'Save Night Flight' }).click();
    const saved = await favorite;
    expect(saved.status()).toBe(204);
    expect(saved.request().postDataJSON().context).toEqual({ email, anonymous: false });
    await expect(page.getByRole('button', { name: 'Remove Night Flight' })).toBeEnabled();

    const profileList = await page.request.get(subjects);
    expect(profileList.status()).toBe(200);
    const { items } = (await profileList.json()) as ListAnalyticsSubjects200;
    expect(items).toHaveLength(1);
    const first = items[0];

    await page.getByRole('button', { name: 'More options' }).click();
    await page.getByRole('button', { name: 'Sign out' }).click();
    await expect(page.getByRole('link', { name: 'Sign in' })).toBeVisible();
    const clearing = collectEvent('search_cleared');
    await page.getByRole('button', { name: 'Clear search' }).click();
    const cleared = await clearing;
    expect(cleared.status()).toBe(204);
    expect(cleared.request().postDataJSON().context).toEqual({ email: '', anonymous: true });
    expect((await page.request.get(subjects)).status()).toBe(401);
    expect((await page.request.get(subjects + '/' + first.subjectId + '/events')).status()).toBe(
      401,
    );

    const signedIn = await viewer.request.post('/api/auth/login', {
      data: { email: randomUUID() + '@example.test' },
    });
    expect(signedIn.status()).toBe(200);
    await viewer.goto('/admin/analytics');
    await expect(viewer.getByRole('heading', { name: 'Analytics', exact: true })).toBeVisible();
    const user = viewer.getByRole('button', { name: email, exact: true });
    await user.press('Enter');
    await expect(viewer.getByText('Signed in', { exact: true })).toBeVisible();
    await expect(viewer.getByText('Clicked Save for show #1', { exact: true })).toBeVisible();
    await expect(viewer.getByText('Added show #1 to favorites', { exact: true })).toBeVisible();
    await expect(viewer.getByText('Signed out', { exact: true })).toBeVisible();
    await expect(viewer.getByRole('heading', { name: 'Activity for ' + email })).toBeVisible();

    const reads: string[] = [];
    viewer.on('request', (request) => {
      if (request.method() === 'GET' && request.url().includes(subjects)) {
        reads.push(request.url());
      }
    });
    await viewer.getByRole('button', { name: 'More options' }).press('Enter');
    const layout = viewer.getByRole('switch', { name: 'Card grid' });
    await layout.press('Space');
    await expect(layout).toBeChecked();
    await expect(layout).toBeFocused();
    await expect(user).toHaveAttribute('aria-pressed', 'true');
    await expect(viewer.getByText('Signed out', { exact: true })).toBeVisible();
    expect(reads).toEqual([]);
    await layout.press('Escape');

    await viewer.getByRole('button', { name: /Guests/ }).click();
    await expect(viewer.getByText('Started a search with Enter', { exact: true })).toBeVisible();
    await expect(viewer.getByText('Opened page 3', { exact: true })).toBeVisible();
    await expect(viewer.getByText('Signed out', { exact: true })).toHaveCount(0);
    const guestHistory = await viewer.request.get(subjects + '/guests/events');
    const { items: guestEvents }: ListAnalyticsEvents200 = await guestHistory.json();
    const sentIds = [paging, cleared].map((event) => event.request().postDataJSON().eventId);
    expect(guestEvents.map(({ eventId }) => eventId)).toEqual(expect.arrayContaining(sentIds));
  } finally {
    await Promise.all([page.close(), viewer.close()]);
    await server.stop();
  }
});
