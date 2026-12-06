import { expect, test } from '@playwright/test';
import { randomUUID } from 'node:crypto';

import { holdRequests } from './holdRequests';


test('смена языка сохраняет исходный гостевой контекст при входе во время загрузки словаря', async ({
  page,
}) => {
  const dictionary = await holdRequests({ page, pattern: /\/locale-ru\.[^/]+\.js$/ });
  const email = randomUUID() + '@example.test';
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.getByRole('link', { name: 'Sign in' })).toBeVisible();
  await page.getByRole('button', { name: 'More options' }).press('Enter');
  await page.getByRole('button', { name: 'Switch to Russian' }).press('Enter');
  await dictionary.requested;

  await page.getByRole('link', { name: 'Sign in' }).click();
  await page.getByRole('textbox', { name: 'Email address' }).fill(email);
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(page.getByRole('banner').getByText(email, { exact: true })).toBeVisible();

  const change = page.waitForResponse(
    (response) =>
      response.url().endsWith('/api/analytics/events') &&
      response.request().postDataJSON()?.type === 'language_changed',
  );
  dictionary.release();
  const response = await change;

  expect(response.status()).toBe(204);
  expect(response.request().postDataJSON()).toMatchObject({
    analyticsScope: null,
    context: { email: '', anonymous: true },
    params: { language: 'ru' },
  });
  await expect(page.locator('html')).toHaveAttribute('lang', 'ru');
});
