import { expect, test } from '@playwright/test';

import { startFlagServer } from './startFlagServer';


for (const {
  reducedMotion,
  locale,
  colorScheme,
  progressLabel,
  exit,
  steps,
  nextLabel,
  backLabel,
} of [
  {
    reducedMotion: 'no-preference',
    locale: 'en',
    colorScheme: 'light',
    progressLabel: 'Purchase steps',
    exit: 'Back to films',
    steps: ['Hall', 'Seat', 'Time', 'Payment'],
    nextLabel: 'Continue',
    backLabel: 'Back',
  },
  {
    reducedMotion: 'reduce',
    locale: 'ru',
    colorScheme: 'dark',
    progressLabel: 'Шаги покупки',
    exit: 'Назад к фильмам',
    steps: ['Выбор зала', 'Выбор места', 'Выбор времени', 'Оплата'],
    nextLabel: 'Продолжить',
    backLabel: 'Назад',
  },
] as const) {
  test(`шаги и кнопки покупки, ${locale}, ${reducedMotion}`, async ({ browser }) => {
    const server = await startFlagServer();
    const page = await browser.newPage({
      baseURL: server.origin,
      httpCredentials: { ...server.credentials, send: 'always' },
      reducedMotion,
      locale,
      colorScheme,
      viewport: { width: locale === 'en' ? 900 : 360, height: 800 },
    });
    try {
      await expect(
        await page.request.patch('/api/feature-flags', { data: { isTicketPurchaseEnabled: true } }),
      ).toBeOK();
      await expect(
        await page.request.post('/api/auth/login', { data: { email: 'stepper@example.test' } }),
      ).toBeOK();
      await page.goto('/tickets/buy/1');

      const progress = page.getByRole('list', { name: progressLabel });
      const current = progress.locator('[aria-current="step"]');
      const catalog = page.getByRole('link', { name: exit });
      const title = page.getByRole('heading', { name: 'Night Flight', level: 1 });
      const [hall, seat] = steps;
      await expect(page.getByRole('region', { name: hall })).toBeFocused();
      await expect(progress.getByRole('listitem')).toHaveCount(4);
      await expect(progress.getByRole('listitem')).toContainText([...steps]);
      expect((await current.getByText(hall, { exact: true }).boundingBox())!.width).toBeGreaterThan(
        1,
      );
      await expect(catalog).toHaveText(exit);
      await expect(catalog).toHaveCSS('text-decoration-line', 'underline');
      const rail = (await progress.boundingBox())!;
      expect(rail.x * 2 + rail.width).toBeCloseTo(page.viewportSize()!.width);
      expect((await title.boundingBox())!.y).toBeGreaterThan(rail.y + rail.height);
      const poster = page.getByRole('main').locator('img');
      await expect(poster).toHaveAttribute('src', '/posters/night-flight.svg');
      await expect(poster).toHaveJSProperty('naturalWidth', 210);
      const advance = page.getByRole('button', { name: nextLabel });
      const back = page.getByRole('button', { name: backLabel, exact: true });
      await expect(back).toHaveCount(0);
      const group = await page.getByRole('group', { name: hall }).boundingBox();
      const button = await advance.boundingBox();
      expect(button!.x + button!.width).toBeCloseTo(group!.x + group!.width);
      expect(button!.height).toBe(44);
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
      await expect(current).toContainText(seat);
      await expect(page.getByRole('region', { name: seat })).toBeFocused();
      if (reducedMotion === 'no-preference') {
        await expect(progress).toHaveAttribute('data-motion-events', '::after,::before');
      } else {
        expect(
          await current.evaluate(
            (element) => getComputedStyle(element, '::after').transitionDuration,
          ),
        ).toBe('0s');
      }
      const previous = (await back.boundingBox())!;
      const next = (await advance.boundingBox())!;
      expect(previous.x).toBeCloseTo(group!.x);
      expect(next.x + next.width).toBeCloseTo(group!.x + group!.width);
      expect(previous.y).toBeCloseTo(next.y);
      expect(previous.width).toBeCloseTo(next.width);
      expect(previous.height).toBeCloseTo(next.height);
      await catalog.click();
      await expect(page).toHaveURL('/');
    } finally {
      await page.close();
      await server.stop();
    }
  });
}
