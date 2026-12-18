import { expect, test } from '@playwright/test';

import { startFlagServer } from './startFlagServer';


test('общий флаг меняет поиск и избранное на месте и сохраняет другие флаги', async ({
  browser,
}) => {
  const server = await startFlagServer();
  const searchContext = await browser.newContext({ baseURL: server.origin });
  const search = await searchContext.newPage();
  const favorites = await browser.newPage({ baseURL: server.origin });
  try {
    await search.request.post('/api/auth/login', { data: { email: 'search@example.test' } });
    await favorites.request.post('/api/auth/login', { data: { email: 'favorites@example.test' } });
    expect((await favorites.request.put('/api/favorites/1')).status()).toBe(204);
    await favorites.goto('/favorites');
    await search.goto('/');
    await search.getByRole('searchbox').fill('night');
    await search.getByRole('button', { name: 'Drama', exact: true }).click();
    const groups = [search, favorites].map((page) =>
      page.locator('main:visible ul[data-layout]').first(),
    );
    const button = groups[0].getByRole('button').first();
    await button.focus();
    const calls: string[] = [];
    for (const page of [search, favorites]) {
      page.on('request', (r) => {
        if (r.isNavigationRequest() || /\/api\/(shows|favorites)\b/.test(r.url())) {
          calls.push(r.url());
        }
      });
    }
    await expect(
      await search.request.patch('/api/feature-flags', { data: { isPreviewEnabled: true } }),
    ).toBeOK();
    for (const value of [true, false, true]) {
      const response = await search.request.patch('/api/feature-flags', {
        data: { isShowCardV2Enabled: value },
      });
      expect(response.status()).toBe(200);
      expect(await response.json()).toEqual({
        isShowCardV2Enabled: value,
        isPreviewEnabled: true,
        isTicketPurchaseEnabled: false,
      });
      for (const group of groups) {
        await expect(group).toHaveAttribute('data-layout', value ? 'poster' : 'classic');
      }
      await expect(button).toBeFocused();
      await expect(search.getByRole('button', { name: 'Drama', exact: true })).toHaveAttribute(
        'aria-pressed',
        'true',
      );
    }
    expect(calls).toEqual([]);
    await search.reload();
    await search.getByRole('searchbox').fill('night');
    await expect(groups[0]).toHaveAttribute('data-layout', 'poster');
    await search.request.patch('/api/feature-flags', { data: { isShowCardV2Enabled: false } });
    await expect(groups[0]).toHaveAttribute('data-layout', 'classic');
  } finally {
    await Promise.all([search.context().close(), favorites.context().close()]);
    await server.stop();
  }
});

test('после выхода из сессии переключение флага возвращает на страницу входа', async ({
  browser,
}) => {
  const server = await startFlagServer();
  const page = await browser.newPage({ baseURL: server.origin });
  try {
    await expect(
      await page.request.post('/api/auth/login', { data: { email: 'viewer@example.test' } }),
    ).toBeOK();
    await Promise.all([
      page.waitForResponse('**/api/favorites/count'),
      page.goto('/admin/analytics?tab=flags'),
    ]);
    const posters = page.getByRole('switch', { name: 'Poster grid' });
    await expect(posters).toBeVisible();
    await expect(await page.request.post('/api/auth/logout')).toBeOK();
    const [save] = await Promise.all([
      page.waitForResponse('**/api/feature-flags'),
      posters.click(),
    ]);
    expect(save.status()).toBe(401);
    await expect(page).toHaveURL(/\/login(?:\?|$)/);
  } finally {
    await page.close();
    await server.stop();
  }
});
