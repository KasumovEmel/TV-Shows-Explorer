import { expect, test } from './authenticatedTest';
import { mockPosterGrid } from './mockPosterGrid';
import { mockSearch } from './mockSearch';


test('при прокрутке сердечко уходит под закреплённый заголовок результатов', async ({ page }) => {
  await page.setViewportSize({ width: 1200, height: 700 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await mockPosterGrid(page);
  await mockSearch(page);
  await page.goto('/');
  await page.getByRole('searchbox').fill('night');
  const firstPage = page.getByRole('list', { name: 'Page 1', exact: true });
  await expect(firstPage).toHaveAttribute('data-layout', 'poster');
  await page.getByRole('link', { name: 'Page 2', exact: true }).press('Enter');
  await expect(page.getByRole('list', { name: 'Page 2', exact: true })).toBeFocused();

  const bar = page.getByRole('heading', { name: 'Results', exact: true }).locator('../..');
  const heart = firstPage.getByRole('button', { name: 'Save Night Flight', exact: true });
  const overlap = await page.evaluate(
    ({ bar, heart }) => {
      const { height } = bar.getBoundingClientRect();
      const before = heart.getBoundingClientRect();
      window.scrollBy({ top: before.top + (before.height - height) / 2, behavior: 'instant' });

      const after = heart.getBoundingClientRect();
      const x = after.left + after.width / 2;
      const y = after.top + after.height / 2;
      const { top, bottom } = bar.getBoundingClientRect();

      return {
        isOverlapping: y > top && y < bottom,
        isBarOnTop: bar.contains(document.elementFromPoint(x, y)),
      };
    },
    { bar: await bar.elementHandle(), heart: await heart.elementHandle() },
  );
  expect(overlap).toEqual({ isOverlapping: true, isBarOnTop: true });
});
