import { expect, test } from '@playwright/test';


test('кнопка темы размывает оба снимка, а переход по ссылке использует свою анимацию', async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'no-preference' });
  await page.goto('/');
  await page.getByRole('button', { name: 'More options' }).press('Enter');
  const button = page.getByRole('button', { name: 'Use dark theme' });
  await button.focus();
  const snapshots = await button.evaluate(async (element: HTMLButtonElement) => {
    element.click();
    const transition = document.activeViewTransition!;
    await transition.ready;
    const animations = document
      .getAnimations()
      .filter(
        (animation) => animation instanceof CSSAnimation && animation.animationName === 'refocus',
      );
    for (const animation of animations) {
      animation.pause();
      animation.currentTime = Number(animation.effect!.getTiming().duration) / 2;
    }
    const styles = ['old', 'new'].map((snapshot) => {
      const style = getComputedStyle(
        document.documentElement,
        `::view-transition-${snapshot}(root)`,
      );

      return {
        filter: style.filter,
        opacity: Number(style.opacity),
        direction: style.animationDirection,
      };
    });
    for (const animation of animations) {
      animation.play();
    }
    await transition.finished;

    return styles;
  });
  expect(snapshots.map((style) => style.direction)).toEqual(['reverse', 'normal']);
  for (const style of snapshots) {
    expect(style.filter).toBe('blur(3px)');
    expect(style.opacity).toBeCloseTo(0.5);
  }
  await expect(page.getByRole('button', { name: 'Use light theme' })).toBeFocused();
  await expect(page.locator('html')).toHaveCSS('filter', 'none');

  const link = page.getByRole('link', { name: 'Sign in' });
  const routeAnimation = await link.evaluate(async (element: HTMLAnchorElement) => {
    element.click();
    const transition = document.activeViewTransition!;
    await transition.ready;

    return getComputedStyle(document.documentElement, '::view-transition-new(root)').animationName;
  });
  expect(routeAnimation).not.toContain('refocus');
  await expect(page).toHaveURL('/login');
});

for (const fallback of ['уменьшенное движение', 'отсутствие API'] as const) {
  test(`тема меняется сразу при ограничении «${fallback}»`, async ({ page }) => {
    await page.emulateMedia({
      reducedMotion: fallback === 'уменьшенное движение' ? 'reduce' : 'no-preference',
    });
    if (fallback === 'отсутствие API') {
      await page.addInitScript(() => {
        Object.defineProperty(document, 'startViewTransition', { value: undefined });
      });
    }
    await page.goto('/');
    await page.getByRole('button', { name: 'More options' }).click();
    const state = await page
      .getByRole('button', { name: 'Use dark theme' })
      .evaluate((element: HTMLButtonElement) => {
        element.click();

        return {
          theme: document.documentElement.dataset.theme,
          isAnimating: !!document.activeViewTransition,
        };
      });
    expect(state).toEqual({ theme: 'dark', isAnimating: false });
  });
}
