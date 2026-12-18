import { expect, test } from '@playwright/test';


const email = 'header@example.test';

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 700 });
  await page.request.post('/api/auth/login', { data: { email } });
  await page.goto('/');
});

test('адрес в шапке сохраняет оформление при распознавании email браузером', async ({ page }) => {
  await expect(page.locator('meta[name="format-detection"]')).toHaveAttribute(
    'content',
    'email=no',
  );
  const address = page.getByRole('banner').getByTitle(email);
  for (const tag of ['a', 'chrome_annotation']) {
    // oxlint-disable-next-line project/object-parameters -- Playwright passes the element and argument separately.
    await address.evaluate((element: HTMLElement, tag) => {
      const annotation = document.createElement(tag);
      if (annotation instanceof HTMLAnchorElement) {
        annotation.href = 'mailto:' + element.title;
      } else {
        annotation.style.borderBottom = '1px solid currentColor';
      }
      annotation.textContent = element.title;
      element.replaceChildren(annotation);
    }, tag);
    const annotation = address.locator(tag);
    await expect(annotation).toHaveCSS('text-decoration-line', 'none');
    await expect(annotation).toHaveCSS('border-bottom-width', '0px');
  }
});

test('адрес остаётся на месте между длинной выдачей и пустым избранным', async ({ page }) => {
  // Give classic scrollbars a measurable width even on hosts with overlay scrollbars.
  await page.route('**/test-scrollbar.css', (route) =>
    route.fulfill({ contentType: 'text/css', body: '::-webkit-scrollbar { width: 16px; }' }),
  );
  await page.addStyleTag({ url: '/test-scrollbar.css' });
  const header = page.getByRole('banner');
  const address = header.getByTitle(email);
  const search = page.getByRole('searchbox');
  await search.fill('night');
  await search.press('Enter');
  await expect(page.getByRole('listitem').first()).toBeVisible();
  await expect(address).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  const position = await address.boundingBox();
  await header.getByRole('link', { name: /Favorites/ }).click();
  await expect(page).toHaveURL('/favorites');
  await expect.poll(() => address.boundingBox()).toEqual(position);
  await header.getByRole('link', { name: 'Season One' }).click();
  await expect(page).toHaveURL('/');
  await expect.poll(() => address.boundingBox()).toEqual(position);
});
