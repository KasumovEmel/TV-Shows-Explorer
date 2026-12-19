import { test as base, expect } from '@playwright/test';
import type { Page } from '@playwright/test';

import { startFlagServer } from './startFlagServer';


async function openSummary(page: Page) {
  await expect(
    await page.request.post('/api/auth/login', { data: { email: 'buyer@example.test' } }),
  ).toBeOK();
  await expect(
    await page.request.patch('/api/feature-flags', { data: { isTicketPurchaseEnabled: true } }),
  ).toBeOK();
  await page.goto('/tickets/buy/1');
  const advance = page.getByRole('button', { name: 'Continue' });
  await page.getByRole('radio', { name: 'Orion' }).check();
  await advance.click();
  await page.getByRole('radio', { name: 'B2', exact: true }).check();
  await advance.click();
  await page.getByRole('radio').last().check();
  await advance.click();
  await expect(page.getByRole('region', { name: 'Payment' })).toBeVisible();
}

const test = base.extend({
  // oxlint-disable-next-line project/object-parameters -- Playwright передаёт зависимости и use отдельно.
  page: async ({ browser }, use) => {
    const server = await startFlagServer();
    const page = await browser.newPage({ baseURL: server.origin, reducedMotion: 'reduce' });
    try {
      await openSummary(page);
      await use(page);
    } finally {
      await page.close();
      await server.stop();
    }
  },
});

for (const isSaved of [true, false]) {
  const failure = isSaved ? 'таймаут после записи' : 'обрыв до записи';
  test(`${failure} — одно подтверждение открывает ровно один билет`, async ({ page }) => {
    const attempts: string[] = [];
    await page.route('**/api/tickets', async (route) => {
      const request = route.request();
      if (request.method() !== 'POST') {
        return route.continue();
      }
      attempts.push(request.postData()!);
      if (attempts.length > 1) {
        return route.continue();
      }
      if (!isSaved) {
        return route.abort('connectionreset');
      }
      // The API commits the ticket but the browser receives no response before its timeout.
      const saved = await route.fetch();
      expect(saved.status()).toBe(204);
    });
    await page.getByRole('button', { name: 'Confirm purchase' }).click();
    await expect(page).toHaveURL(/\/tickets\/upcoming$/, { timeout: 15_000 });
    await expect(page.getByRole('article')).toHaveCount(1);
    await expect(page.getByRole('article')).toContainText('B2');
    expect(attempts).toHaveLength(isSaved ? 1 : 2);
    expect(new Set(attempts).size).toBe(1);
    const response = await page.request.get('/api/tickets');
    expect((await response.json()).items).toMatchObject([{ id: JSON.parse(attempts[0]).id }]);
  });
}

test('при смене аккаунта повтор не оформляет билет для другого пользователя', async ({ page }) => {
  await page.route(
    '**/api/tickets',
    async (route) => {
      await expect(
        await page.request.post('/api/auth/login', { data: { email: 'other@example.test' } }),
      ).toBeOK();
      await route.abort('connectionreset');
    },
    { times: 1 },
  );
  const confirm = page.getByRole('button', { name: 'Confirm purchase' });
  await confirm.click();
  await expect(page.locator('[data-kind=error]')).toBeVisible();
  await expect(confirm).toBeEnabled();
  await expect(page).toHaveURL(/step=summary$/);
  expect(await (await page.request.get('/api/tickets')).json()).toEqual({ items: [] });
});

test('уход со сводки отменяет проверку покупки и повтор', async ({ page }) => {
  const methods: string[] = [];
  await page.route('**/api/tickets', (route) => {
    methods.push(route.request().method());
    if (route.request().method() === 'POST') {
      return route.abort('connectionreset');
    }
  });
  const stopped = page.waitForEvent(
    'requestfailed',
    (request) => request.url().endsWith('/api/tickets') && request.method() === 'GET',
  );
  const confirm = page.getByRole('button', { name: 'Confirm purchase' });
  await confirm.click();
  await expect(page.getByText('Checking whether your ticket was saved…')).toBeVisible();
  await expect(confirm).toBeDisabled();
  await page.getByRole('link', { name: 'Back to films' }).click();
  await stopped;
  await expect(page.getByRole('searchbox')).toBeVisible();
  expect(methods).toEqual(['POST', 'GET']);
});
