import { expect, test } from '@playwright/test';

import { mockPosterGrid } from './mockPosterGrid';
import { mockSearch } from './mockSearch';


test('основная обложка получает приоритет, остальные загружаются лениво', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await mockSearch(page);
  await page.goto('/');
  await page.getByRole('searchbox').fill('night');
  const first = page
    .getByRole('listitem')
    .filter({ has: page.getByRole('heading', { name: 'Night Flight' }) });
  const next = page
    .getByRole('listitem')
    .filter({ has: page.getByRole('heading', { name: 'Night Radio' }) });
  await expect(first.locator('img')).toHaveAttribute('loading', 'eager');
  await expect(first.locator('img')).toHaveAttribute('fetchpriority', 'high');
  await expect(next.locator('img')).toHaveAttribute('loading', 'lazy');

  await mockPosterGrid(page);
  await page.reload();
  await page.getByRole('searchbox').fill('night');
  await expect(first.locator('img[loading="eager"]')).toHaveCount(2);
  await expect(first.locator('img[fetchpriority="high"]')).toHaveCount(1);
  await expect(first.locator('img[fetchpriority="high"]')).toHaveCSS('object-fit', 'cover');
  await expect(next.locator('img[loading="lazy"]')).toHaveCount(2);
  await expect(page.locator('main img[fetchpriority="high"]')).toHaveCount(1);
});
