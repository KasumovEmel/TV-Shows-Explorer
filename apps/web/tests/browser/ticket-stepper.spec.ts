import { expect, test } from '@playwright/test';

import { startFlagServer } from './startFlagServer';


for (const reducedMotion of ['no-preference', 'reduce'] as const) {
  test(`шаг покупки, направление заполнения и положение кнопки: ${reducedMotion}`, async ({
    browser,
  }) => {
    const server = await startFlagServer();
    const page = await browser.newPage({
      baseURL: server.origin,
      httpCredentials: { ...server.credentials, send: 'always' },
      reducedMotion,
      viewport: { width: 360, height: 800 },
    });
    try {
      await expect(
        await page.request.patch('/api/feature-flags', { data: { isTicketPurchaseEnabled: true } }),
      ).toBeOK();
      await expect(
        await page.request.post('/api/auth/login', { data: { email: 'stepper@example.test' } }),
      ).toBeOK();
      await page.goto('/tickets/buy/1');

      const progress = page.getByRole('list', { name: 'Purchase steps' });
      const current = progress.locator('[aria-current="step"]');
      const hallHeading = page.getByRole('heading', { name: 'Choose a cinema hall' });
      await expect(hallHeading).toBeFocused();
      await expect(progress.getByRole('listitem')).toHaveCount(4);
      await expect(current).toContainText('1. Choose a cinema hall');
      const blocks = await Promise.all(
        [
          page.getByRole('link', { name: 'Back to shows' }),
          page.getByRole('heading', { name: 'Ticket purchase' }),
          progress,
          page.getByText('Night Flight', { exact: true }),
          hallHeading,
        ].map((block) => block.boundingBox()),
      );
      for (let index = 1; index < blocks.length; index += 1) {
        expect(blocks[index]!.y).toBeGreaterThan(blocks[index - 1]!.y);
      }

      const advance = page.getByRole('button', { name: 'Continue' });
      const group = await page.getByRole('group', { name: 'Choose a cinema hall' }).boundingBox();
      const button = await advance.boundingBox();
      expect(button!.x + button!.width).toBeCloseTo(group!.x + group!.width);
      await progress.evaluate((element) => {
        const segments: string[] = [];
        element.addEventListener('transitionstart', (event) => {
          const transition = event as TransitionEvent;
          if (transition.propertyName === 'transform') {
            segments.push(transition.pseudoElement);
            element.setAttribute('data-motion-events', segments.join(','));
          }
        });
      });
      await page.getByRole('radio', { name: 'Aurora' }).check();
      await advance.click();
      await expect(current).toContainText('2. Choose a screening time');
      await expect(page.getByRole('heading', { name: 'Choose a screening time' })).toBeFocused();
      if (reducedMotion === 'no-preference') {
        await expect(progress).toHaveAttribute('data-motion-events', '::after,::before');
      } else {
        expect(
          await current.evaluate(
            (element) => getComputedStyle(element, '::after').transitionDuration,
          ),
        ).toBe('0s');
      }
    } finally {
      await page.close();
      await server.stop();
    }
  });
}
