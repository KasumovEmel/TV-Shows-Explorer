import { expect, test } from '@playwright/test';


test('первая ссылка пропускает шапку и переносит фокус к содержимому', async ({ page }) => {
  for (const [path, firstField] of [
    ['/', 'searchbox'],
    ['/login', 'textbox'],
  ] as const) {
    await page.goto(path);
    const main = page.getByRole('main');
    const heading = main.getByRole('heading', { level: 1 });
    await expect(heading).toBeVisible();
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'Skip to main content' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(heading).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(main.getByRole(firstField)).toBeFocused();
  }
});

test('заголовок и фокус следуют за экраном и языком', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle('Search TV shows — Season One');
  await page.getByRole('link', { name: 'Sign in' }).press('Enter');
  await expect(page.getByRole('heading', { name: 'Sign in' })).toBeFocused();
  await expect(page).toHaveTitle('Sign in — Season One');
  await page.keyboard.press('Tab');
  const email = page.getByRole('textbox', { name: 'Email address' });
  await expect(email).toBeFocused();
  await expect(email).toHaveAttribute('autocomplete', 'username');
  await expect(email).toHaveJSProperty('spellcheck', false);
  await page.getByRole('button', { name: 'More options' }).press('Enter');
  await page.getByRole('button', { name: 'Switch to Russian' }).press('Enter');
  await expect(page).toHaveTitle('Вход — Season One');
  await expect(page.getByRole('button', { name: 'Переключить на английский' })).toBeFocused();
  await page.goBack();
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
  await expect(page).toHaveTitle('Поиск сериалов — Season One');
});

for (const fallback of ['уменьшенное движение', 'отсутствие API'] as const) {
  test(`ссылки и редирект сохраняют историю без анимации: ${fallback}`, async ({ page }) => {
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
    await expect(page.getByRole('searchbox')).toBeVisible();
    const length = await page.evaluate(() => history.length);
    await page.getByRole('link', { name: 'Season One' }).press('Enter');
    await page.getByRole('link', { name: 'Sign in' }).press('Enter');
    await expect(page).toHaveURL('/login');
    expect(await page.evaluate(() => history.length)).toBe(length + 1);
    await page.goBack();
    await expect(page.getByRole('searchbox')).toBeVisible();
    await page.goto('/favorites');
    await expect(page).toHaveURL('/login');
    await page.goBack();
    await expect(page).toHaveURL('/');
    await expect(page.getByRole('searchbox')).toBeVisible();
  });
}
