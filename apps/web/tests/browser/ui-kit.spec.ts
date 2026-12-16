import { expect, test } from '@playwright/test';

import en from '~/lib/localization/locales/en.json' with { type: 'json' };
import ru from '~/lib/localization/locales/ru.json' with { type: 'json' };


for (const width of [320, 1280]) {
  test(`UI Kit, ширина ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.emulateMedia({
      colorScheme: width === 320 ? 'dark' : 'light',
      reducedMotion: 'reduce',
    });
    const strings = width === 320 ? ru : en;
    await page.addInitScript(
      (language) => localStorage.setItem('tv-shows-explorer.language', language),
      width === 320 ? 'ru' : 'en',
    );
    await page.goto('/fixture.html?ui-kit');
    const count = page.getByRole('status');
    await expect(count).toHaveText('0');
    await page.keyboard.press('Tab');
    const add = page.getByRole('button', { name: '+1' });
    await expect(add).toBeFocused();
    await add.press('Enter');
    await expect(count).toHaveText('1');
    await expect(count).toHaveAccessibleName(/1/);
    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: strings.recovery.restore })).toBeFocused();
    await page.keyboard.press('Space');
    await expect(count).toHaveText('0');
    const chip = page.getByRole('button', { name: strings.catalog.all, exact: true });
    await expect(chip).toHaveAttribute('aria-pressed', 'false');
    await chip.click();
    await expect(chip).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByRole('button', { name: strings.catalog.results })).toBeDisabled();
    await page.getByRole('link', { name: 'Icon' }).click();
    await expect(page).toHaveURL(/#icons$/);
    await expect(page.getByRole('listitem')).toHaveCount(13);
    await expect(page.locator('li svg[aria-hidden="true"]')).toHaveCount(13);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  });
}
