import { expect, test } from '@playwright/test';

import { startFlagServer } from './startFlagServer';
import type { EmailLogin } from './types';


async function enterEmail({ page, email }: EmailLogin) {
  await page.getByRole('textbox', { name: 'Email address' }).fill(email);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('banner').getByText(email)).toBeVisible();
}

test('покупка из карточки сохраняется после повторного входа и видна только владельцу', async ({
  browser,
}) => {
  const server = await startFlagServer();
  const context = await browser.newContext({ baseURL: server.origin, reducedMotion: 'reduce' });
  const page = await context.newPage();
  const admin = await browser.newPage({
    baseURL: server.origin,
    reducedMotion: 'reduce',
    httpCredentials: server.credentials,
  });
  const email = 'buyer@example.test';
  try {
    await page.goto('/');
    await page.getByRole('searchbox').fill('night');
    const buy = page.getByRole('link', { name: 'Buy Ticket for Night Flight' });
    await expect(page.getByRole('heading', { name: 'Night Flight' })).toBeVisible();
    await expect(buy).toHaveCount(0);
    await expect(
      await admin.request.post('/api/auth/login', { data: { email: 'admin@example.test' } }),
    ).toBeOK();
    await admin.goto('/admin/analytics');
    await admin.getByRole('tab', { name: 'History' }).press('End');
    const flagsTab = admin.getByRole('tab', { name: 'Feature flags' });
    await expect(flagsTab).toBeFocused();
    await expect(flagsTab).toHaveAttribute('aria-selected', 'true');
    await expect(admin).toHaveURL(/\?tab=flags$/);
    await admin.reload();
    await expect(flagsTab).toHaveAttribute('aria-selected', 'true');
    const ticketsFlag = admin.getByRole('switch', { name: 'Ticket purchases' });
    await admin.route('**/api/feature-flags', (route) => route.fulfill({ status: 401 }), {
      times: 1,
    });
    await ticketsFlag.press('Space');
    await expect(admin.getByRole('status')).toHaveText(
      'Only flag administrators can change these settings.',
    );
    await expect(ticketsFlag).not.toBeChecked();
    await expect(ticketsFlag).toBeFocused();
    await expect(buy).toHaveCount(0);
    await ticketsFlag.press('Space');
    await expect(admin.getByRole('status')).toHaveText('Feature flags saved.');
    await expect(ticketsFlag).toBeChecked();
    await buy.click();
    await expect(page).toHaveURL(/\/login\?next=/);
    await enterEmail({ page, email });
    await expect(page.getByRole('heading', { name: 'Choose a cinema hall' })).toBeFocused();
    const advance = page.getByRole('button', { name: 'Continue' });
    await expect(advance).toBeDisabled();
    await page.getByRole('radio', { name: 'Aurora' }).check();
    await advance.click();
    await expect(page.getByRole('heading', { name: 'Choose a screening time' })).toBeFocused();
    const screening = page.getByRole('radio').last();
    const date = await screening.locator('..').innerText();
    await screening.check();
    await advance.click();
    await expect(page.getByRole('radio', { name: 'A2 (unavailable)' })).toBeDisabled();
    await page.getByRole('radio', { name: 'A1', exact: true }).check();
    await advance.click();
    await expect(page.getByRole('heading', { name: 'Summary' })).toBeFocused();
    await page.getByRole('button', { name: 'Back' }).click();
    await expect(page.getByRole('radio', { name: 'A1', exact: true })).toBeChecked();
    await advance.click();
    await expect(page.locator('dl')).toContainText('Night Flight');
    await expect(page.locator('dl')).toContainText('Aurora');
    await expect(page.locator('dl')).toContainText(date.trim());
    await expect(page.locator('dl')).toContainText('A1');
    await page.getByRole('button', { name: 'Confirm purchase' }).click();
    await expect(page).toHaveURL(/\/tickets\/upcoming$/);
    await expect(page.getByRole('heading', { name: 'Upcoming shows' })).toBeFocused();
    await expect(page.getByRole('heading', { name: 'Night Flight' })).toBeVisible();
    await expect(page.locator('time')).toHaveText(date.trim());
    await ticketsFlag.click();
    await expect(admin.getByRole('status')).toHaveText('Feature flags saved.');
    await expect(ticketsFlag).not.toBeChecked();

    await page.getByRole('button', { name: 'More options' }).click();
    await page.getByRole('button', { name: 'Sign out' }).click();
    await expect(page).toHaveURL(/\/$/);
    await page.goto('/tickets/upcoming');
    await enterEmail({ page, email: 'other@example.test' });
    await expect(page.getByText('You have no tickets for upcoming shows.')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Night Flight' })).toHaveCount(0);
    await page.getByRole('button', { name: 'More options' }).click();
    await page.getByRole('button', { name: 'Sign out' }).click();
    await expect(page).toHaveURL(/\/$/);
    await page.goto('/tickets/upcoming');
    await enterEmail({ page, email });
    await expect(page.getByRole('heading', { name: 'Night Flight' })).toBeVisible();
    await page.getByRole('button', { name: 'More options' }).click();
    await expect(page.getByRole('link', { name: 'Tickets' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  } finally {
    await Promise.all([context.close(), admin.close()]);
    await server.stop();
  }
});
