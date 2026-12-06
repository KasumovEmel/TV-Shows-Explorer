import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';


const config = readFileSync(new URL('../../../../deploy/nginx.conf', import.meta.url), 'utf8');
const header = 'Content-Security-Policy-Report-Only';
const policy = config.match(/add_header Content-Security-Policy-Report-Only "([^"]+)"/)?.[1];
if (!policy) {
  throw new Error('Missing document CSP in nginx');
}

for (const path of ['/login', '/admin/analytics']) {
  test('политика разрешает загрузку и принимает отчёты браузера: ' + path, async ({ page }) => {
    const reports: string[] = [];
    page.on('request', (request) => {
      if (new URL(request.url()).pathname === '/api/csp-reports') {
        reports.push(request.postDataJSON()['csp-report']['effective-directive']);
      }
    });
    await page.route('**' + path, async (route) => {
      const response = await route.fetch();
      await route.fulfill({ response, headers: { ...response.headers(), [header]: policy } });
    });
    await page.goto(path);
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
    expect(isAllowed).toBe(true);
    expect((await received).status()).toBe(204);
    expect(reports).toEqual(['connect-src']);
  });
}
