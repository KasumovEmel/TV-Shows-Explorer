import { expect, test } from './authenticatedTest';
import type { ReleaseRequest } from './types';


test('до ответа заблокирован только удаляемый билет, после ошибки доступен повтор', async ({
  page,
}) => {
  const items = ['A1', 'B2'].map((seat) => ({
    id: crypto.randomUUID(),
    showId: '1',
    showTitle: 'Night Flight',
    hallName: 'Orion',
    startsAt: '2030-01-01T10:00:00Z',
    seat,
  }));
  await page.route('**/api/tickets', (route) => route.fulfill({ json: { items } }));
  const endpoint = '**/api/tickets/' + items[0].id;
  let release!: ReleaseRequest;
  const pending = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(endpoint, async (route) => {
    await pending;
    await route.fulfill({ status: 503 });
  });
  await page.goto('/tickets/upcoming');
  const first = page.getByRole('article').filter({ hasText: 'A1' });
  const second = page.getByRole('article').filter({ hasText: 'B2' });
  const row = page.getByRole('listitem').filter({ has: first });
  const ticketText = await row.innerText();
  const remove = first.getByRole('button');
  await remove.press('Enter');
  const dialog = page.getByRole('alertdialog');
  await expect(first).toHaveCSS('filter', 'none');
  const sent = page.waitForRequest(endpoint);
  await dialog.getByRole('button', { name: 'Delete ticket' }).click();
  expect((await sent).method()).toBe('DELETE');
  await expect(dialog).toBeHidden();
  await expect(first).toHaveCSS('filter', /blur\([1-9]/);
  expect(await row.innerText()).toBe(ticketText);
  await expect(first).toHaveCSS('pointer-events', 'none');
  await expect(first).toHaveAttribute('aria-busy', 'true');
  await expect(remove).toHaveJSProperty('disabled', true);
  await expect(second).toHaveCSS('filter', 'none');
  await expect(second.getByRole('button')).toBeEnabled();
  release();
  await expect(first).toHaveCSS('filter', 'none');
  await expect(remove).toBeEnabled();
  await expect(remove).toBeFocused();
  await remove.click();
  await expect(dialog).toBeVisible();
});
