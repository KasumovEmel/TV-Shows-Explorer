import { expect, test } from './authenticatedTest';
import { holdRequests } from './holdRequests';
import type { ReleaseRequest } from './types';


test('ждёт проверки сессии, игнорирует старый ответ и сохраняет историю при ошибке подгрузки', async ({
  page,
}) => {
  const base = '**/api/analytics/subjects';
  const guestRoute = `${base}/guests/events**`;
  const session = await holdRequests({ page, pattern: /\/api\/auth\/session$/ });
  const guestRequested = page.waitForRequest(guestRoute);
  let releaseGuest!: ReleaseRequest;
  const guestHistory = new Promise<void>((resolve) => {
    releaseGuest = resolve;
  });
  const subjectId = 'a'.repeat(32);
  const profile = { subjectId, label: 'AAAAAAAAAAAA', eventCount: 2 };
  const guests = { subjectId: 'guests', eventCount: 1 };
  let listRequests = 0;
  const cursors: (string | null)[] = [];

  await page.route(base, (route) => {
    listRequests++;

    return route.fulfill({ json: { items: [profile], guests, nextCursor: null } });
  });
  await page.route(guestRoute, async (route) => {
    await guestHistory;
    await route.fulfill({ status: 401 }).catch(() => undefined);
  });
  await page.route(`${base}/${subjectId}/events**`, (route) => {
    const cursor = new URL(route.request().url()).searchParams.get('cursor');
    cursors.push(cursor);
    if (cursors.length === 2) {
      return route.fulfill({ status: 429 });
    }

    return route.fulfill({
      json: {
        items: [
          {
            eventId: `${cursors.length}`,
            occurredAt: Date.UTC(2026, 11, 6),
            type: cursor ? 'logout_succeeded' : 'login_succeeded',
            params: {},
          },
        ],
        nextCursor: cursor ? null : 'next',
      },
    });
  });

  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'dark' });
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto('/admin/analytics');
  await session.requested;
  expect(listRequests).toBe(0);
  session.release();
  const heading = page.getByRole('heading', { name: 'Analytics', exact: true });
  await expect(heading).toBeFocused();
  await expect(page).toHaveTitle('Analytics — Season One');
  const guest = page.getByRole('button', { name: 'Guests' });
  const user = page.getByRole('button', { name: 'User AAAAAAAAAAAA' });
  await expect(user).toBeVisible();
  const prompt = page.getByText('Select a user or Guests to see their activity.');
  const usersTitle = page.getByRole('heading', { name: 'Users' });
  await expect(prompt).toHaveCSS('text-align', 'center');
  expect(await prompt.evaluate((element) => element.getBoundingClientRect().top)).toBeGreaterThan(
    await user.evaluate((element) => element.getBoundingClientRect().bottom),
  );
  await page.setViewportSize({ width: 1100, height: 800 });
  expect(await prompt.evaluate((element) => element.getBoundingClientRect().top)).toBeGreaterThan(
    await usersTitle.evaluate((element) => element.getBoundingClientRect().bottom),
  );
  await page.setViewportSize({ width: 375, height: 800 });
  expect(cursors).toEqual([]);
  await guest.press('Enter');
  await guestRequested;
  await user.press('Space');
  await expect(user).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByText('Signed in', { exact: true })).toBeVisible();
  releaseGuest();

  await page.getByRole('button', { name: 'Show more activity' }).press('Enter');
  await expect(page.getByText('Could not load more activity.')).toBeVisible();
  await expect(page.locator('[data-kind=warning]')).toBeVisible();
  await expect(page.getByText('Signed in', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Retry loading activity' }).click();
  await expect(page.getByText('Signed out', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Show more activity' })).toHaveCount(0);
  expect(cursors).toEqual([null, 'next', 'next']);

  await page.getByRole('button', { name: 'More options' }).press('Enter');
  const grid = page.getByRole('switch', { name: 'Card grid' });
  await grid.press('Space');
  await expect(grid).toBeFocused();
  await expect(page.locator('main ul[data-layout]')).toHaveAttribute('data-layout', 'poster');
  await expect(user).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByText('Signed in', { exact: true })).toBeVisible();
  expect(listRequests).toBe(1);
  expect(cursors).toHaveLength(3);

  await page.getByRole('button', { name: 'Switch to Russian' }).click();
  await expect(page.getByRole('heading', { name: 'Аналитика', exact: true })).toBeVisible();
  await expect(page.getByText('Вошёл в аккаунт', { exact: true })).toBeVisible();
  await expect(page.locator('main time').first()).toHaveAttribute(
    'datetime',
    '2026-12-06T00:00:00.000Z',
  );
  await expect(page).toHaveURL('/admin/analytics');
});
