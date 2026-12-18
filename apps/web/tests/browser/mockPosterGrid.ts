import type { Page } from '@playwright/test';


export async function mockPosterGrid(page: Page) {
  await page.route('**/api/feature-flags/events', (route) =>
    route.fulfill({
      contentType: 'text/event-stream',
      body: 'retry: 60000\ndata: {"isShowCardV2Enabled":true}\n\n',
    }),
  );
}
