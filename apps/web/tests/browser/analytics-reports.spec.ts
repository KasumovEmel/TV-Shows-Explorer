import { expect, test } from '@playwright/test';
import { randomUUID } from 'node:crypto';

import { startFlagServer } from './startFlagServer';


test('reports aggregate matching events and restore saved configurations for the same account', async ({
  browser,
}) => {
  const server = await startFlagServer();
  const page = await browser.newPage({
    baseURL: server.origin,
    viewport: { width: 390, height: 844 },
  });
  const today = new Date().toISOString().slice(0, 10);
  const email = 'reports@example.test';
  try {
    for (const method of ['enter', 'debounce']) {
      await expect(
        await page.request.post('/api/analytics/events', {
          data: {
            eventId: randomUUID(),
            occurredAt: Date.now(),
            analyticsScope: null,
            context: { email: '', anonymous: true },
            type: 'search_started',
            params: { method, query: 'night' },
          },
        }),
      ).toBeOK();
    }
    await expect(await page.request.post('/api/auth/login', { data: { email } })).toBeOK();
    await page.goto('/admin/analytics');
    await page.getByRole('tab', { name: 'History' }).press('ArrowRight');
    await expect(page.getByRole('tab', { name: 'Reports' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    await expect(page.getByRole('heading', { name: 'Overview' })).toBeVisible();
    await expect(page.getByRole('article', { name: 'App opens' })).toBeVisible();
    await expect(page.getByRole('article', { name: 'Adds to favorites' })).toBeVisible();
    await page.getByRole('button', { name: 'Open in builder: Search starts' }).click();
    const form = page.getByRole('form', { name: 'Report builder' });
    await expect(form.getByLabel('Metric')).toHaveCSS('appearance', 'none');
    await expect(form.getByLabel('Breakdown')).toHaveValue('audience');
    await form.getByLabel('Period').selectOption('custom');
    await form.getByLabel('From', { exact: true }).fill(today);
    await form.getByLabel('To', { exact: true }).fill(today);
    await form.getByLabel('Audience').selectOption('guests');
    await form.getByLabel('Search method').selectOption('enter');
    await form.getByRole('button', { name: 'Run report' }).click();

    const region = page.getByRole('region', { name: 'Report builder' });
    const chart = region.getByRole('article', { name: 'Search starts' });
    await chart.getByText('Chart data', { exact: true }).click();
    await expect(chart.getByRole('row', { name: 'Guests 1' })).toBeVisible();
    await form.getByLabel('Report name').fill('Guest searches with Enter');
    await form.getByRole('button', { name: 'Save report' }).click();
    await expect(form.getByRole('status')).toHaveText('Report saved.');
    await form.getByLabel('Search method').selectOption('debounce');
    await form.getByLabel('Report name').fill('Guest searches after typing');
    await form.getByRole('button', { name: 'Save report' }).click();
    await expect
      .poll(() =>
        page.evaluate(
          () => document.documentElement.scrollWidth === document.documentElement.clientWidth,
        ),
      )
      .toBe(true);

    await page.reload();
    await expect(page.getByRole('tab', { name: 'Reports' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    await expect(form.getByLabel('My reports').locator('option')).toHaveCount(3);
    await form.getByLabel('My reports').selectOption('Guest searches with Enter');
    await expect(form.getByLabel('Period')).toHaveValue('custom');
    await expect(form.getByLabel('From', { exact: true })).toHaveValue(today);
    await expect(form.getByLabel('Audience')).toHaveValue('guests');
    await expect(form.getByLabel('Search method')).toHaveValue('enter');
    await chart.getByText('Chart data', { exact: true }).click();
    await expect(chart.getByRole('row', { name: 'Guests 1' })).toBeVisible();

    await expect(
      await page.request.post('/api/auth/login', { data: { email: 'another@example.test' } }),
    ).toBeOK();
    await page.reload();
    await expect(form.getByLabel('Report name')).toBeVisible();
    await expect(form.getByLabel('My reports')).toHaveCount(0);
  } finally {
    await page.close();
    await server.stop();
  }
});
