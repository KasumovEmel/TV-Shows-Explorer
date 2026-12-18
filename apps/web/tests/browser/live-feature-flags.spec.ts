import { expect, test } from '@playwright/test';

import { startFlagServer } from './startFlagServer';


test('общий флаг меняет оба профиля на месте, локальный выбор действует до перезагрузки своей вкладки', async ({
  browser,
  playwright,
}) => {
  const server = await startFlagServer();
  const searchContext = await browser.newContext({ baseURL: server.origin });
  const search = await searchContext.newPage();
  const favorites = await browser.newPage({ baseURL: server.origin });
  const admin = await playwright.request.newContext({
    baseURL: server.origin,
    httpCredentials: { ...server.credentials, send: 'always' },
  });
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
    for (const value of [true, false]) {
      const response = await admin.patch('/api/feature-flags', {
        data: { isShowCardV2Enabled: value, isPreviewEnabled: true },
      });
      expect(response.status()).toBe(200);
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
    const sibling = await search.context().newPage();
    await sibling.goto('/favorites');
    await search.getByRole('button', { name: 'More options' }).press('Enter');
    const toggle = search.getByRole('switch', { name: 'Poster grid' });
    await expect(toggle).not.toBeChecked();
    await toggle.press('Space');
    await expect(toggle).toBeChecked();
    await expect(groups[0]).toHaveAttribute('data-layout', 'poster');
    await sibling.getByRole('button', { name: 'More options' }).click();
    const siblingToggle = sibling.getByRole('switch', { name: 'Poster grid' });
    await expect(siblingToggle).not.toBeChecked();
    await expect(groups[1]).toHaveAttribute('data-layout', 'classic');

    for (const value of [true, false, true]) {
      const response = await admin.patch('/api/feature-flags', {
        data: { isShowCardV2Enabled: value },
      });
      expect(await response.json()).toEqual({
        isShowCardV2Enabled: value,
        isPreviewEnabled: true,
        isTicketPurchaseEnabled: false,
      });
      await expect(siblingToggle).toBeChecked({ checked: value });
      await expect(groups[1]).toHaveAttribute('data-layout', value ? 'poster' : 'classic');
      await expect(groups[0]).toHaveAttribute('data-layout', 'poster');
    }
    await toggle.click();
    await expect(groups[0]).toHaveAttribute('data-layout', 'classic');
    await expect(siblingToggle).toBeChecked();
    await search.reload();
    await search.getByRole('button', { name: 'More options' }).click();
    await expect(toggle).toBeChecked();
    await search.getByRole('searchbox').fill('night');
    await expect(groups[0]).toHaveAttribute('data-layout', 'poster');
    await admin.patch('/api/feature-flags', { data: { isShowCardV2Enabled: false } });
    await expect(groups[0]).toHaveAttribute('data-layout', 'classic');
  } finally {
    await Promise.all([search.context().close(), favorites.context().close(), admin.dispose()]);
    await server.stop();
  }
});
