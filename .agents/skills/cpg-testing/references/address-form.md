# Test the two sides of an address search and the submit action

## Write a plan before implementing the feature

Suppose a form collects the customer's name, street, city, region, country and postal code. Reuse the UI kit's tests for input, selection, keyboard behavior and the loading button. The feature owns the address query, mapping suggestions, validation, serialization and recovery after an error.

| Regression | Keep real | Supply or observe at the boundary | Required evidence |
| --- | --- | --- | --- |
| The query is constant or loses a space | Field, handler and request builder | Capture GET and supply an empty response | Two different inputs produce their own decoded query |
| A returned street disappears | Field, response parser and option rendering | Supply two identifiable suggestions | Both full labels become visible |
| An invalid city is accepted | Form validation and submit handler | Observe writes until validation finishes | Field error and zero writes, then a successful correction |
| A failed order looks saved | Form, serialization and recovery | Reject the first POST and accept the next one | Error, preserved city, one new write on retry and confirmation |

The following blocks form one Playwright spec for a **hypothetical** app with a configured base URL. Replace the API paths, fixtures and labels with the product contract. The form at `/address` starts with all required fields valid except City. Address suggestions are optional. Typing in Address initiates the search. No search runs on mount. Selectors use English labels.

## From input to request

```ts
import { expect, test } from '@playwright/test';

const lookup = '**/api/addresses?**';
const orders = '**/api/orders';

for (const value of ['Main', 'North Road']) {
  test('sends the entered street ' + value, async ({ page }) => {
    await page.route(lookup, (route) => route.fulfill({ json: { items: [] } }));
    await page.goto('/address');
    const sent = page.waitForRequest(lookup);
    await page.getByRole('combobox', { name: 'Address' }).fill(value);
    const request = await sent;
    expect(request.method()).toBe('GET');
    expect(new URL(request.url()).searchParams.get('q')).toBe(value);
  });
}
```

An assertion that a hook was called would miss a serialization error. A hard-coded Main passes one row. The second row also exercises space encoding without relying on the order of URL parameters.

## From response to visible options

```ts
test('shows both streets returned by the provider', async ({ page }) => {
  const items = [
    { id: 'a1', label: '12 Main St, Oslo' },
    { id: 'a2', label: '14 Main St, Oslo' },
  ];
  await page.route(lookup, (route) => route.fulfill({ json: { items } }));
  await page.goto('/address');
  await page.getByRole('combobox', { name: 'Address' }).fill('Main');
  const list = page.getByRole('listbox');
  await expect(list).toBeVisible();
  for (const name of ['12 Main St, Oslo', '14 Main St, Oslo']) {
    await expect(list.getByRole('option', { name, exact: true })).toBeVisible();
  }
});
```

A stub returning these streets for every query cannot detect a missing query. That is why the first check matters. Use a representative fixture at the boundary the app calls. A fixture for your own API cannot verify a remote map service, its authentication or a server-side adapter. Test those separately if they own the risk.

## Validation, submission and retry

This example assumes validation produces an inline alert, and a 503 preserves input and offers Retry. The server accepts a JSON body containing `city`. On success the form shows Saved. Each test owns its requests and response sequence.

```ts
test('blocks a missing city and accepts the corrected form', async ({ page }) => {
  let writes = 0;
  await page.route(orders, (route) => {
    writes++;
    return route.fulfill({ status: 201, json: { id: 'order-7' } });
  });
  await page.goto('/address');
  const submit = page.getByRole('button', { name: 'Submit' });
  const city = page.getByRole('textbox', { name: 'City' });
  await submit.click();
  await expect(city).toHaveAttribute('aria-invalid', 'true');
  await expect(page.getByRole('alert')).toHaveText('City is required');
  expect(writes).toBe(0);
  await city.fill('Oslo');
  await submit.click();
  await expect(page.getByRole('status')).toHaveText('Saved');
  expect(writes).toBe(1);
});

test('retry repeats the intended write once and confirms success', async ({ page }) => {
  const requests: string[] = [];
  await page.route(orders, (route) => {
    const req = route.request();
    requests.push(req.method() + ' ' + req.postDataJSON().city);
    if (requests.length === 1) {
      return route.fulfill({ status: 503, json: { code: 'unavailable' } });
    }
    return route.fulfill({ status: 201, json: { id: 'order-7' } });
  });
  await page.goto('/address');
  const city = page.getByRole('textbox', { name: 'City' });
  await city.fill('Oslo');
  await page.getByRole('button', { name: 'Submit' }).click();
  await expect(page.getByRole('alert')).toHaveText('Could not save');
  await expect(city).toHaveValue('Oslo');
  expect(requests).toEqual(['POST Oslo']);
  await page.getByRole('button', { name: 'Retry' }).click();
  await expect(page.getByRole('status')).toHaveText('Saved');
  await expect(page.getByRole('alert')).toBeHidden();
  expect(requests).toEqual(['POST Oslo', 'POST Oslo']);
});
```

Prefer driving validation through the form when field wiring is part of the change. If a form needs extensive setup for unrelated context, analytics and logging, call its pure validator for the input matrix. That leaves field binding and submission unverified. Keep a narrow form test for those risks.

Retrying a write here is an explicit product decision. Where duplicate writes matter, also check the server's deduplication contract. A successful response supplied by a test cannot prove a single persisted order.
