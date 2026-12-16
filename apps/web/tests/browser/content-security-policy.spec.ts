import { expect, test } from '@playwright/test';

import { documentCsp } from '../contentSecurityPolicy';


for (const path of ['/login', '/admin/analytics']) {
  test('CSP разрешает запуск и блокирует ресурс вне политики: ' + path, async ({ page }) => {
    const reports: string[] = [];
    page.on('request', (request) => {
      if (new URL(request.url()).pathname === '/api/csp-reports') {
        reports.push(request.postDataJSON()['csp-report']['effective-directive']);
      }
    });
    const response = await page.goto(path);
    expect(await response?.headerValue('content-security-policy')).toBe(
      documentCsp['Content-Security-Policy'],
    );
    await expect(page.getByRole('textbox', { name: 'Email address' })).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    const received = page.waitForResponse('**/api/csp-reports');
    const isAllowed = await page.evaluate(async () => {
      try {
        return (await fetch('data:text/plain,csp-test')).ok;
      } catch {
        return false;
      }
    });
    expect(isAllowed).toBe(false);
    expect((await received).status()).toBe(204);
    expect(reports).toEqual(['connect-src']);
  });
}
