import { expect, test } from '@playwright/test';

import { respond, searchRoute } from './mockSearch';
import type { ReleaseRequest } from './types';


for (const width of [320, 1440]) {
  test(`отступы над карточками при разном числе жанров и страниц, ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const field = page.getByRole('searchbox');
    await expect(field).toBeVisible();
    await page.evaluate(() => document.fonts.ready);

    for (const total of [1, 2, 30]) {
      const genres = total === 1 ? ['Drama', 'Romance'] : [];
      const request = page.waitForRequest(searchRoute);
      let release!: ReleaseRequest;
      const pending = new Promise<void>((resolve) => {
        release = resolve;
      });
      await page.route(searchRoute, async (route) => {
        await pending;
        await respond({
          route,
          items: Array.from({ length: total }, (_, i) => ({
            id: String(i + 1),
            originalTitle: 'Show ' + i,
            genres: total === 30 ? ['Genre ' + i] : genres,
          })),
        });
      });
      await field.fill(String(total));
      await field.press('Enter');
      await request;
      const results = page.getByRole('region', { name: 'Results', exact: true });
      const skeleton = results.locator('ul[aria-hidden="true"] > li').first();
      await expect(skeleton).toBeVisible();
      const before = await skeleton.boundingBox();
      await expect(results.locator('[inert] i').first()).toBeVisible();
      await expect(results.getByRole('group')).toHaveCount(0);
      await expect(results.getByRole('navigation')).toHaveCount(0);
      await expect(results.getByRole('button')).toHaveCount(0);
      const footer = results.locator('footer');
      await expect(footer).toHaveAttribute('aria-hidden', 'true');
      await expect(footer.locator('a, [tabindex]')).toHaveCount(0);
      const loadingFooter = await footer.boundingBox();
      release();
      const firstCard = results.getByRole('listitem').first();
      await expect(firstCard).toBeVisible();
      const card = await firstCard.boundingBox();
      if (width === 1440 || total === 30) {
        expect(card!.y).toBe(before!.y);
      } else {
        const count = await results.getByRole('status').boundingBox();
        expect(card!.y - count!.y - count!.height).toBeLessThanOrEqual(8);
      }
      await expect(footer.getByRole('link', { name: 'Data from TVmaze' })).toBeVisible();
      if (total === 30) {
        await expect(footer.getByRole('status')).toContainText('Showing 3 of 30');
        expect((await footer.boundingBox())!.height).toBe(loadingFooter!.height);
        const last = results.getByRole('button', { name: 'Genre 29', exact: true });
        await last.focus();
        await expect(last).toBeInViewport();
        await last.press('Space');
        await expect(last).toHaveAttribute('aria-pressed', 'true');
      } else {
        await expect(results.getByRole('navigation')).toHaveCount(0);
        const chips = results.getByRole('group');
        if (total === 2) {
          await expect(chips).toHaveCount(0);
          if (width === 320) {
            const intro = await page.getByRole('region', { name: 'What to watch?' }).boundingBox();
            const heading = await results.getByRole('heading', { level: 2 }).boundingBox();
            expect(heading!.y - intro!.y - intro!.height).toBeLessThanOrEqual(12);
          }
        } else if (width === 320) {
          const lastChip = await chips.getByRole('button').last().boundingBox();
          const filter = await chips.locator('..').boundingBox();
          expect(filter!.y + filter!.height - lastChip!.y - lastChip!.height).toBeCloseTo(13);
        }
      }
    }
  });
}
