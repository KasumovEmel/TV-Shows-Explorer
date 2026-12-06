import { expect, test } from './authenticatedTest';
import type { ReleaseRequest } from './types';


test('следующая страница профилей сохраняет выбор гостей и позволяет обновить вытесненный профиль', async ({
  page,
}) => {
  const first = { subjectId: 'a'.repeat(64), label: 'AAAAAAAAAAAA', eventCount: 1 };
  const second = { subjectId: 'b'.repeat(64), label: 'BBBBBBBBBBBB', eventCount: 1 };
  const guests = { subjectId: 'guests', eventCount: 0 };
  const requests: (string | null)[] = [];
  let release!: ReleaseRequest;
  const pending = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(/\/api\/analytics\/subjects(?:\?.*)?$/, async (route) => {
    const cursor = new URL(route.request().url()).searchParams.get('cursor');
    requests.push(cursor);
    if (requests.length === 2) {
      return route.fulfill({ status: 502 });
    }
    if (cursor === 'final-profile') {
      await pending;

      return route
        .fulfill({ json: { items: [second], guests, nextCursor: null } })
        .catch(() => undefined);
    }

    const remaining = cursor ? 'final-profile' : null;

    return route.fulfill({
      json: {
        items: cursor ? [second] : [first],
        guests,
        nextCursor: requests.length === 1 ? 'next-profile' : remaining,
      },
    });
  });
  await page.route('**/api/analytics/subjects/guests/events', (route) =>
    route.fulfill({ json: { items: [], nextCursor: null } }),
  );
  await page.route('**/api/analytics/subjects/' + second.subjectId + '/events', (route) =>
    route.fulfill({ status: 404 }),
  );
  await page.goto('/admin/analytics');
  const guest = page.getByRole('button', { name: 'Guests', exact: true });
  const firstProfile = page.getByRole('button', { name: 'User AAAAAAAAAAAA', exact: true });
  const secondProfile = page.getByRole('button', { name: 'User BBBBBBBBBBBB', exact: true });
  await expect(firstProfile).toBeVisible();
  await guest.press('Enter');
  await expect(page.getByText('No activity yet.')).toBeVisible();

  await page.getByRole('button', { name: 'Show more users' }).press('Enter');
  await expect(page.getByText('Could not load more users.')).toBeVisible();
  await expect(firstProfile).toBeVisible();
  await page.getByRole('button', { name: 'Retry loading users' }).press('Enter');
  await expect(secondProfile).toBeVisible();
  await expect(guest).toHaveCount(1);
  await expect(guest).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByText('No activity yet.')).toBeVisible();
  expect(requests).toEqual([null, 'next-profile', 'next-profile']);

  await secondProfile.press('Enter');
  await expect(page.getByText('This user’s activity is no longer available.')).toBeVisible();
  const next = page.waitForRequest('**/api/analytics/subjects?cursor=final-profile');
  await page.getByRole('button', { name: 'Show more users' }).press('Enter');
  const pendingPage = await next;
  const canceled = page.waitForEvent('requestfailed', (request) => request === pendingPage);
  await page.getByRole('button', { name: 'Refresh users' }).press('Enter');
  await canceled;
  release();
  await expect(secondProfile).toHaveCount(0);
  await expect(firstProfile).toBeVisible();
  await expect(guest).toHaveAttribute('aria-pressed', 'false');
  expect(requests).toEqual([null, 'next-profile', 'next-profile', 'final-profile', null]);
});

test('потеря действующей сессии закрывает панель при чтении следующей истории', async ({
  page,
}) => {
  const profiles = page.waitForResponse('**/api/analytics/subjects');
  await page.goto('/admin/analytics');
  expect((await profiles).status()).toBe(200);
  const guest = page.getByRole('button', { name: 'Guests', exact: true });
  await expect(guest).toBeVisible();
  expect((await page.request.post('/api/auth/logout')).status()).toBe(204);
  const rejected = page.waitForResponse('**/api/analytics/subjects/guests/events');
  await guest.press('Enter');
  expect((await rejected).status()).toBe(401);
  await expect(page).toHaveURL('/login');
  await expect(guest).toHaveCount(0);
});
