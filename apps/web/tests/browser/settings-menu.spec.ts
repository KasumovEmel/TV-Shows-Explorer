import { expect, test } from '@playwright/test';


function nextControlKey(browserName: string) {
  // macOS WebKit uses Option+Tab to include buttons in keyboard navigation.
  return browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab';
}

for (const width of [320, 1280]) {
  test('меню шапки для гостя и пользователя, ширина ' + width, async ({ page, browserName }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.addInitScript(() => localStorage.setItem('tv-shows-explorer.language', 'ru'));
    await page.goto('/');
    const header = page.getByRole('banner');
    const menu = header.getByRole('button', { name: 'Ещё', exact: true });
    const panel = header.getByRole('group', { name: 'Ещё' });
    const tickets = header.getByRole('link', { name: 'Билеты' });
    await expect(header.getByRole('link', { name: 'Войти' })).toBeVisible();
    await expect(header.getByRole('link', { name: 'Избранное' })).toHaveCount(0);
    await expect(tickets).toHaveCount(0);
    await menu.press('Space');
    await expect(panel.getByRole('button')).toHaveCount(2);
    await expect(panel.getByRole('link', { name: 'Админ-консоль' })).toHaveCount(0);
    await expect(panel.getByText('Русский', { exact: true })).toBeVisible();
    await expect(panel.getByText('Системная', { exact: true })).toBeVisible();
    await expect(panel.getByRole('switch')).toHaveCount(0);
    await page.keyboard.press(nextControlKey(browserName));
    await page.keyboard.press('Escape');
    await expect(panel).toBeHidden();
    await expect(menu).toBeFocused();
    await menu.click();
    await page.mouse.click(4, 4);
    await expect(panel).toBeHidden();

    const email =
      width === 320 ? 'long.email.for.a.small.screen@example.test' : 'reader@example.test';
    await page.request.post('/api/auth/login', { data: { email } });
    await page.reload();
    const address = header.getByText(email);
    const heart = header.getByRole('link', { name: 'Избранное (0)' });
    await expect(address).toBeVisible();
    await expect(heart).toBeVisible();
    await expect(tickets).toHaveAttribute('href', '/tickets/upcoming');
    await expect(header.getByRole('button', { name: 'Выйти' })).toHaveCount(0);
    await menu.click();
    await expect(panel.getByRole('button')).toHaveCount(3);
    await expect(panel.getByRole('button', { name: 'Выйти' })).toBeVisible();
    await expect(panel.getByRole('link', { name: 'Билеты' })).toHaveCount(0);
    await expect(panel.getByRole('switch')).toHaveCount(0);
    const adminLink = panel.getByRole('link', { name: 'Админ-консоль' });
    await expect(adminLink).toHaveAttribute('href', '/admin/analytics');
    const bounds = await panel.boundingBox();
    expect(bounds!.x).toBeGreaterThanOrEqual(0);
    expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(width);
    const controls = await Promise.all(
      [address, heart, tickets, menu].map((control) => control.boundingBox()),
    );
    expect(controls[0]!.width).toBeGreaterThan(width === 320 ? 50 : 100);
    for (const [index, control] of controls.slice(0, -1).entries()) {
      expect(control!.x + control!.width).toBeLessThanOrEqual(controls[index + 1]!.x);
    }
    expect(controls[2]!.width).toBe(controls[1]!.width);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    await page.screenshot({ path: test.info().outputPath('header.png') });
    await heart.click();
    await expect(page).toHaveURL(/\/favorites$/);
    await expect(heart).toHaveAttribute('aria-current', 'page');
    await expect(menu).toHaveAttribute('aria-expanded', 'false');
    await heart.press(nextControlKey(browserName));
    await expect(tickets).toBeFocused();
    await page.keyboard.press(nextControlKey(browserName));
    await expect(menu).toBeFocused();
    await tickets.press('Enter');
    await expect(page).toHaveURL(/\/tickets\/upcoming$/);
    await expect(tickets).toHaveAttribute('aria-current', 'page');
    await expect(tickets.locator('svg')).toHaveCSS('fill', 'rgb(255, 213, 74)');
    await page.goBack();
    await expect(tickets.locator('svg')).toHaveCSS('fill', 'none');
  });
}

for (const colorScheme of ['light', 'dark'] as const) {
  test('подсветка и подсказки кнопок шапки, тема ' + colorScheme, async ({ page, browserName }) => {
    await page.emulateMedia({ colorScheme });
    await page.goto('/');
    const themeName = 'System theme. Use dark theme';
    const theme = page.getByRole('button', { name: themeName });
    const language = page.getByRole('button', { name: 'Switch to Russian' });
    const more = page.getByRole('button', { name: 'More options' });
    const background = 'rgba(0, 0, 0, 0)';
    await expect(page.getByRole('banner').getByRole('link', { name: 'Sign in' })).toHaveCSS(
      'background-color',
      background,
    );
    await expect(language).toBeHidden();
    await more.press('Enter');
    await expect(language).toContainText('English');
    await expect(theme).toContainText('System');
    await expect(theme).toHaveAttribute('title', themeName);
    await expect(language).toHaveAttribute('title', 'Switch to Russian');
    await expect(theme).toHaveCSS('background-color', background);
    await expect(language).toHaveCSS('background-color', background);
    await theme.hover();
    await expect(theme).toHaveCSS('background-color', /[,/]\s*0\.\d+\)$/);
    const hovered = await theme.evaluate((el) => getComputedStyle(el).backgroundColor);
    await language.hover();
    await expect(language).toHaveCSS('background-color', hovered);
    await page.mouse.move(0, 0);
    await expect(language).toHaveCSS('background-color', background);
    await more.focus();
    await page.keyboard.press(nextControlKey(browserName));
    await expect(language).toBeFocused();
    await expect(language).toHaveCSS('outline-style', 'solid');
    await language.press('Enter');
    await expect(page.getByRole('button', { name: 'Переключить на английский' })).toHaveAttribute(
      'title',
      'Переключить на английский',
    );
  });
}
