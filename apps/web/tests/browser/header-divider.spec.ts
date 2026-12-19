import { test as guestTest } from '@playwright/test';

import { expect, test } from './authenticatedTest';


guestTest(
  'при переходе на вход разделитель исчезает без изменения высоты шапки',
  async ({ page }) => {
    const header = page.getByRole('banner');
    await page.goto('/');
    await expect(header).toHaveCSS('border-bottom-width', '1px');
    const height = await header.evaluate((element) => getComputedStyle(element).height);
    await header.getByRole('link', { name: 'Sign in' }).click();
    await expect(page).toHaveURL('/login');
    await expect(header).toHaveCSS('border-bottom-width', '0px');
    await expect(header).toHaveCSS('height', height);
    await page.goBack();
    await expect(page.getByRole('searchbox')).toBeVisible();
    await expect(header).toHaveCSS('border-bottom-width', '1px');
  },
);

for (const path of ['/favorites', '/tickets/upcoming', '/admin/analytics']) {
  test(`при переходе между поиском и ${path} разделитель остаётся в поиске`, async ({ page }) => {
    const header = page.getByRole('banner');
    await page.goto(path);
    await expect(page).toHaveURL(path);
    await expect(header).toHaveCSS('border-bottom-width', '0px');
    await header.getByRole('link', { name: 'Season One' }).click();
    await expect(page.getByRole('searchbox')).toBeVisible();
    await expect(header).toHaveCSS('border-bottom-width', '1px');
  });
}
