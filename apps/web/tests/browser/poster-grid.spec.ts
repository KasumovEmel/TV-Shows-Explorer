import { expect, test } from './authenticatedTest';
import { respond, searchRoute } from './mockSearch';
import type { ReleaseRequest } from './types';


test('сетка для трёх ширин, скелетоны, подгрузка, обложки и обе темы', async ({ page }) => {
  await page.setViewportSize({ width: 1200, height: 900 });
  let release!: ReleaseRequest;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  let requests = 0;
  const items = Array.from({ length: 7 }, (_, index) => ({
    id: String(index + 1),
    originalTitle: index === 0 ? '123 saker' : 'Night Flight ' + index,
    genres: ['Drama'],
    poster: index === 0 ? undefined : '/missing-poster.jpg',
  }));
  await page.route(searchRoute, async (route) => {
    requests++;
    await gate;
    await respond({ route, items });
  });
  await page.goto('/');
  await page.getByRole('searchbox').fill('night');
  const skeleton = page.locator('[aria-hidden=true][data-layout]');
  await expect(skeleton).toHaveAttribute('data-layout', 'classic');
  await page.getByRole('button', { name: 'More options' }).click();
  const selector = page.getByRole('switch', { name: 'Poster grid' });
  await selector.click();
  await expect(skeleton).toHaveAttribute('data-layout', 'poster');
  const frame = skeleton.locator('li > div').first();
  const box = await frame.boundingBox();
  release();
  const list = page.getByRole('list', { name: 'Page 1', exact: true });
  const cards = list.getByRole('listitem');
  await expect(cards).toHaveCount(3);
  expect(await cards.first().locator('div').first().boundingBox()).toEqual(box);
  await expect(cards.first().getByText('123', { exact: true })).toBeVisible();
  await expect(cards.nth(1).getByText('NF', { exact: true })).toBeVisible();
  for (const [width, count] of [
    [1200, 3],
    [620, 2],
    [320, 1],
  ]) {
    await page.setViewportSize({ width, height: 900 });
    await expect
      .poll(() => list.evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(' ').length))
      .toBe(count);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  }
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(cards.first().getByRole('heading')).toBeVisible();
  await selector.press('Escape');
  await page.getByRole('link', { name: 'Page 3', exact: true }).press('Enter');
  const last = page.getByRole('list', { name: 'Page 3', exact: true });
  await expect(last).toBeFocused();
  await expect(last.getByRole('listitem')).toHaveCount(1);
  const count = requests;
  await page.getByRole('button', { name: 'More options' }).click();
  await selector.click();
  await expect(last).toHaveAttribute('data-layout', 'classic');
  await expect(page.getByRole('listitem')).toHaveCount(7);
  expect(requests).toBe(count);
});

test('добавление, ошибка удаления и заполнение места в избранном', async ({ page }) => {
  let streams = 0;
  page.on('request', (request) => {
    if (new URL(request.url()).pathname === '/api/feature-flags/events') {
      streams++;
    }
  });
  await page.goto('/');
  await page.getByRole('button', { name: 'More options' }).click();
  await page.getByRole('switch', { name: 'Poster grid' }).click();
  await page.getByRole('searchbox').fill('night');
  for (const name of ['Night Flight', 'Night Radio', 'Night Shift']) {
    await page.getByRole('button', { name: 'Save ' + name, exact: true }).click();
    await expect(page.getByRole('button', { name: 'Remove ' + name, exact: true })).toBeEnabled();
  }
  await page.getByRole('link', { name: 'Favorites (3)' }).click();
  const heading = page.getByRole('heading', { name: 'Favorites (3)' });
  await expect(heading).toBeFocused();
  await expect(page).toHaveTitle('Favorites — Season One');
  await expect(page.getByRole('heading', { level: 2 })).toHaveCount(3);
  expect(streams).toBe(1);
  const list = page
    .getByRole('main')
    .filter({ has: page.getByRole('heading', { level: 1, name: /^Favorites/ }) })
    .getByRole('list');
  await expect(list).toHaveAttribute('data-layout', 'poster');
  const cards = list.getByRole('listitem');
  await expect(cards).toHaveCount(3);
  const start = await cards.nth(1).evaluate((el: HTMLElement) => [el.offsetLeft, el.offsetTop]);
  const remove = cards.nth(1).getByRole('button');
  await page.route('**/api/favorites/2', (route) => route.fulfill({ status: 500 }), { times: 1 });
  await remove.click();
  await expect(page.locator('[data-kind=error]')).toBeVisible();
  await expect(cards).toHaveCount(3);
  await remove.click();
  await expect(cards).toHaveCount(2);
  expect(await cards.last().evaluate((el: HTMLElement) => [el.offsetLeft, el.offsetTop])).toEqual(
    start,
  );
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await cards.first().getByRole('button').click();
  await expect(cards).toHaveCount(1);
  await cards.first().getByRole('button').click();
  await expect(page.getByText('No saved shows yet.')).toBeVisible();
});
