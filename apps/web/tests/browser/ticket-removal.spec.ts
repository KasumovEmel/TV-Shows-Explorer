import { expect, test } from '@playwright/test';
import { randomUUID } from 'node:crypto';

import { startFlagServer } from './startFlagServer';
import type { GetTicketOptions200 } from '../../src/api/generated/catalog.schemas';


test('удаление билета подтверждается в диалоге приложения', async ({ browser }) => {
  const server = await startFlagServer();
  const context = await browser.newContext({
    baseURL: server.origin,
    httpCredentials: { ...server.credentials, send: 'always' },
    reducedMotion: 'reduce',
  });
  try {
    const page = await context.newPage();
    await expect(
      await page.request.patch('/api/feature-flags', { data: { isTicketPurchaseEnabled: true } }),
    ).toBeOK();
    await expect(
      await page.request.post('/api/auth/login', { data: { email: 'buyer@example.test' } }),
    ).toBeOK();
    const options = await page.request.get('/api/tickets/options/1');
    const { halls } = (await options.json()) as GetTicketOptions200;
    const hall = halls[0];
    const [first, second] = hall.seats.filter((seat) => seat.isAvailable);
    const [firstTime, secondTime] = hall.screenings.slice(-2);
    const id = randomUUID();
    for (const ticket of [
      { id, seat: first.id, startsAt: firstTime },
      { id: randomUUID(), seat: second.id, startsAt: secondTime },
    ]) {
      await expect(
        await page.request.post('/api/tickets', {
          data: { ...ticket, showId: '1', hallId: hall.id },
        }),
      ).toBeOK();
    }

    await page.goto('/tickets/upcoming');
    const heading = page.getByRole('heading', { name: 'Upcoming shows' });
    const card = page.getByRole('article').filter({ hasText: first.id });
    const remove = card.getByRole('button', {
      name: 'Delete ticket for Night Flight, seat ' + first.id,
    });
    const secondCard = page.getByRole('article').filter({ hasText: second.id });
    await expect(remove).toHaveCSS('opacity', '0');
    await card.hover();
    await expect(remove).toHaveCSS('opacity', '1');

    const dialog = page.getByRole('alertdialog', { name: 'Delete ticket?' });
    const cancel = dialog.getByRole('button', { name: 'Cancel' });
    const confirm = dialog.getByRole('button', { name: 'Delete ticket' });
    const date = await card.locator('time').innerText();
    await remove.click();
    await expect(dialog).toHaveAccessibleDescription(`Night Flight ${date} Seat ${first.id}`);
    await expect(cancel).toBeFocused();
    await cancel.click();
    await remove.press('Enter');
    await dialog.click({ position: { x: 8, y: 8 } });
    await expect(dialog).toBeVisible();
    await page.mouse.click(4, 4);
    await expect(dialog).toBeHidden();
    await expect(remove).toBeFocused();
    await heading.hover();
    await heading.focus();
    await page.keyboard.press('Tab');
    await expect(remove).toBeFocused();
    await expect(remove).toHaveCSS('opacity', '1');
    await page.keyboard.press('Enter');
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();

    const endpoint = '**/api/tickets/' + id;
    await page.route(endpoint, (route) => route.fulfill({ status: 503 }), { times: 1 });
    await page.keyboard.press('Enter');
    await confirm.click();
    await expect(page.getByText('Could not load the data. Please try again.')).toBeVisible();
    await expect(card).toBeVisible();

    const deleted = page.waitForResponse(
      (response) =>
        response.url().endsWith('/api/tickets/' + id) && response.request().method() === 'DELETE',
    );
    await page.keyboard.press('Enter');
    await confirm.click();
    expect((await deleted).status()).toBe(204);
    await expect(card).toHaveCount(0);
    await expect(heading).toBeFocused();
    await page.reload();
    await expect(secondCard).toBeVisible();
    await expect(card).toHaveCount(0);

    const touch = await browser.newContext({
      baseURL: server.origin,
      storageState: await context.storageState(),
      hasTouch: true,
      viewport: { width: 360, height: 640 },
      colorScheme: 'dark',
    });
    try {
      const mobile = await touch.newPage();
      await mobile.goto('/tickets/upcoming');
      const button = mobile.getByRole('button', {
        name: 'Delete ticket for Night Flight, seat ' + second.id,
      });
      await expect(button).toHaveCSS('opacity', '1');
      await button.tap();
      const mobileDialog = mobile.getByRole('alertdialog');
      await expect(mobileDialog).toBeInViewport();
      await mobileDialog.getByRole('button', { name: 'Delete ticket' }).tap();
      await expect(mobile.getByText('You have no tickets for upcoming shows.')).toBeVisible();
    } finally {
      await touch.close();
    }
  } finally {
    await context.close();
    await server.stop();
  }
});
