import { expect, test } from './authenticatedTest';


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
