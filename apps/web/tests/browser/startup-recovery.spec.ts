import { expect, test } from '@playwright/test';


for (const asset of ['index', 'lib-react', 'catalog']) {
  test('повтор запуска после ошибки загрузки ' + asset, async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('tv-shows-explorer.language', 'ru'));
    await page.route(new RegExp('/' + asset + '\\.[^/]+\\.js$'), (route) => route.abort());
    await page.goto('/login');
    const retry = page.getByRole('button', { name: 'Повторить' });
    await expect(retry).toBeFocused();
    await expect(page.getByRole('alert')).toHaveText('Не удалось загрузить Season One.');
    await expect(page.getByRole('progressbar')).toHaveCount(0);
    await page.unrouteAll();
    await retry.press('Enter');
    await expect(page.getByRole('textbox', { name: 'Электронная почта' })).toBeVisible();
    await expect(page).toHaveURL(/\/login$/);
  });
}
