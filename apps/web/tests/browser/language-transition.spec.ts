import { expect, test } from '@playwright/test';

import { holdRequests } from './holdRequests';


test('переключение языка размывает экран после успешной загрузки словаря в обе стороны', async ({
  page,
}) => {
  const dictionary = /\/locale-ru\.[^/]+\.js$/;
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.route(dictionary, (route) => route.abort(), { times: 1 });
  await page.goto('/');
  await page.getByRole('button', { name: 'More options' }).press('Enter');
  const snapshots = await page.evaluateHandle(() => {
    const records: Promise<string[]>[] = [];
    const start = document.startViewTransition.bind(document);

    async function readSnapshots(transition: ViewTransition) {
      const root = document.documentElement;
      const previous = root.lang;
      await transition.ready;
      const next = root.lang;
      const heading = document.querySelector('h1')!.textContent;
      const animation = getComputedStyle(root, '::view-transition-new(root)').animationName;
      await transition.finished;

      return [previous, next, heading, animation];
    }

    document.startViewTransition = (options) => {
      const transition = start(options);
      records.push(readSnapshots(transition));

      return transition;
    };

    return records;
  });
  const toRussian = page.getByRole('button', { name: 'Switch to Russian' });
  const toEnglish = page.getByRole('button', { name: 'Переключить на английский' });
  await toRussian.press('Enter');
  await expect(page.locator('[data-kind="error"]')).toBeVisible();
  expect(await snapshots.evaluate((records) => records.length)).toBe(0);

  const held = await holdRequests({ page, pattern: dictionary });
  await toRussian.press('Enter');
  await held.requested;
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('What to watch?');
  expect(await snapshots.evaluate((records) => records.length)).toBe(0);
  held.release();
  await expect(toEnglish).toBeFocused();
  expect(await snapshots.evaluate((records) => records[0])).toEqual([
    'en',
    'ru',
    'Что смотрим?',
    'refocus',
  ]);
  await toEnglish.press('Enter');
  await expect(toRussian).toBeFocused();
  expect(await snapshots.evaluate((records) => records[1])).toEqual([
    'ru',
    'en',
    'What to watch?',
    'refocus',
  ]);
});

for (const fallback of ['уменьшенное движение', 'отсутствие API'] as const) {
  test(`язык переключается без перехода при ограничении «${fallback}»`, async ({ page }) => {
    await page.emulateMedia({
      reducedMotion: fallback === 'уменьшенное движение' ? 'reduce' : 'no-preference',
    });
    await page.addInitScript((fallback) => {
      Object.defineProperty(document, 'startViewTransition', {
        value:
          fallback === 'отсутствие API'
            ? undefined
            : () => {
                throw new Error('Включено уменьшенное движение');
              },
      });
    }, fallback);
    await page.goto('/');
    await page.getByRole('button', { name: 'More options' }).press('Enter');
    await page.getByRole('button', { name: 'Switch to Russian' }).press('Enter');
    await expect(page.getByRole('button', { name: 'Переключить на английский' })).toBeFocused();
    await expect(page.locator('html')).toHaveAttribute('lang', 'ru');
    await page.reload();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Что смотрим?');
  });
}
