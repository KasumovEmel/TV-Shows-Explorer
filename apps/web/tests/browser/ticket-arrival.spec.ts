import { expect, test } from '@playwright/test';

import { startFlagServer } from './startFlagServer';


test('после успешной покупки билет уменьшается и долетает до жёлтой иконки', async ({
  browser,
}) => {
  const server = await startFlagServer();
  const page = await browser.newPage({
    baseURL: server.origin,
    httpCredentials: { ...server.credentials, send: 'always' },
    reducedMotion: 'no-preference',
    colorScheme: 'dark',
    viewport: { width: 360, height: 525 },
  });
  try {
    await expect(
      await page.request.patch('/api/feature-flags', { data: { isTicketPurchaseEnabled: true } }),
    ).toBeOK();
    await expect(
      await page.request.post('/api/auth/login', { data: { email: 'arrival@example.test' } }),
    ).toBeOK();
    await page.goto('/tickets/buy/1');
    const advance = page.getByRole('button', { name: 'Continue' });
    await page.getByRole('radio', { name: 'Aurora' }).check();
    await advance.click();
    await page.getByRole('radio', { name: 'A1', exact: true }).check();
    await advance.click();
    await page.getByRole('radio').first().check();
    await advance.click();

    const confirm = page.getByRole('button', { name: 'Confirm purchase' });
    const ticket = page.getByRole('article');
    await expect(ticket).toContainText('Night Flight');
    await page.route('**/api/tickets', (route) => route.fulfill({ status: 503 }), { times: 1 });
    await confirm.click();
    await expect(confirm).toBeEnabled();
    await expect(ticket).toBeVisible();
    await expect(page).toHaveURL(/step=summary$/);
    expect(await ticket.evaluate((element) => element.getAnimations().length)).toBe(0);

    await confirm.click();
    const arrival = await page.waitForFunction(() => {
      const ticket = document.querySelector('#buy-ticket-step-content article');
      const icon = document.querySelector('[data-payment] a[href="/tickets/upcoming"] svg');
      const flight = ticket?.getAnimations()[0];
      const flash = icon?.getAnimations()[0];
      if (ticket && icon && flight && flash) {
        flight.pause();
        flash.pause();

        return { ticket, icon, flight, flash };
      }
    });
    const frames = await arrival.evaluate((active) => {
      const { ticket, icon, flight, flash } = active!;
      const duration = Number(flight.effect!.getTiming().duration);
      flight.currentTime = 0;
      flash.currentTime = 0;
      const start = ticket.getBoundingClientRect();
      const destination = icon.getBoundingClientRect();
      flight.currentTime = duration * 0.7;
      const mid = ticket.getBoundingClientRect();
      flight.currentTime = duration;
      const end = ticket.getBoundingClientRect();
      const flashTiming = flash.effect!.getTiming();
      const flashDelay = flashTiming.delay ?? 0;
      flash.currentTime = flashDelay + Number(flashTiming.duration) * 0.28;
      const fill = getComputedStyle(icon).fill;
      flight.play();
      flash.play();

      return {
        startWidth: start.width,
        midWidth: mid.width,
        startY: start.y,
        midY: mid.y,
        destinationX: destination.x + destination.width / 2,
        destinationY: destination.y + destination.height / 2,
        endX: end.x + end.width / 2,
        endY: end.y + end.height / 2,
        flashDelay,
        duration,
        fill,
      };
    });
    expect(frames.midWidth).toBeLessThan(frames.startWidth);
    expect(frames.midY).toBeLessThan(frames.startY);
    expect(frames.endX).toBeCloseTo(frames.destinationX);
    expect(frames.endY).toBeCloseTo(frames.destinationY);
    expect(frames.flashDelay).toBeGreaterThan(frames.duration * 0.9);
    expect(frames.fill).toBe('rgb(255, 213, 74)');
    await expect(page).toHaveURL(/\/tickets\/upcoming$/);
    await expect(page.getByRole('heading', { name: 'Upcoming shows' })).toBeFocused();
    await expect(page.getByRole('article')).toContainText('Night Flight');
  } finally {
    await page.close();
    await server.stop();
  }
});
