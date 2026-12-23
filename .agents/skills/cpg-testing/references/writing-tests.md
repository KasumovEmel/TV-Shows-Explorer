# Write a behavior test

## Turn a requirement into an executable case

1. Write down the starting state, action and expected result. Include the relevant failure or boundary. For example, a valid address query displays the provider's suggestions. A temporary failure leaves the text available for retry.
2. Read the existing suite and runner configuration. Identify the real entry point, the dependencies needed to reproduce the failure, and the state the caller can observe. Reuse an existing test that would catch the same bug.
3. Assign the test to the owner of the changed behavior. Choose the fastest available test that crosses the failing boundary. A route, adapter and query parser can run together in process. A component can be tested in a browser fixture. Name the level by the parts exercised.
4. Arrange the smallest realistic state, perform the same action as the consumer, then assert the result. Name the test after the condition and outcome. Keep setup local when a reader needs it to understand the result. Split cases when independent failures need different setup or fixes.

| Behavior | Keep real | Control in the test | Assert |
| --- | --- | --- | --- |
| A rule or transformation | Public function | Plain inputs and an explicit clock if needed | Value or error and any promised state change |
| A reusable input or button | Component and real interaction | Props, options and callbacks | Accessible state, visible content or callback payload |
| Address suggestions | Feature, request code and response mapping | Provider response at the transport boundary | Outbound query and options rendered from that response |
| A protected checkout | Browser, app, API, session and persistence | Test account, initial data and unrelated providers | Saved order visible after reload and access restricted to its owner |

## Unit test a stable rule

This example assumes `normalizeQuery` trims outer whitespace and preserves interior spaces. Run this with the project's Node test setup. The subject can change its implementation and keep the same cases.

```js
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { normalizeQuery } from './normalizeQuery.js';

test('trims the edges and preserves spaces inside a query', () => {
  assert.equal(normalizeQuery('  night  flight  '), 'night  flight');
});

test('turns whitespace-only input into an empty query', () => {
  assert.equal(normalizeQuery('   '), '');
});
```

When a Task promises a write, use an in-memory dependency to observe the accepted value or rejection. Verify a dependency call when the boundary contract is itself the behavior, such as a skipped write for invalid input or an idempotency key on retry.

## Exercise a reusable component in isolation

Render the public component with data and callbacks. Keep the product store, remote provider and screen context outside the UI kit. This separation is useful even with a single consumer. A screen test can then focus on which data it supplies and how it handles selection.

Suppose a movie picker opens on click, removes the list from the accessibility tree when closed and mounts Clear only after a selection. Compare the design states before writing code. Replace these assumptions with the actual requirements for keyboard focus, opening, clearing and async options.

| State or action | Observable contract |
| --- | --- |
| Empty on mount | Movie labels the field. The popup is collapsed. No Clear button |
| First click on the empty field | The label lifts, the arrow points up, options appear and Clear is still absent |
| Type a filter | Only matching titles remain. A nonmatching title makes the filter test meaningful |
| Choose a movie, then clear it | The selection becomes the field value. Clear appears. Clearing restores an empty field |

Use browser checks for label position and arrow direction when the design requires them. The DOM example below checks semantics and interaction. It assumes Testing Library, user-event, a runner with `test` and `expect` globals, jest-dom matchers and cleanup between tests.

Prefer roles and accessible names for interactions. In this example `screen.queryByTitle('Clear')` checks whether the control is mounted, including when CSS hides it. If the same controls or interactions recur, give them names in a local Page Object. Keep expectations in the test. A static method, object or function works. For multiple pickers, scope the queries to the intended one and account for a popup rendered in a portal.

```tsx
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Autocomplete } from '../Autocomplete';

const picker = {
  field: () => screen.getByRole('combobox', { name: 'Movie' }),
  list: () => screen.queryByRole('listbox'),
  clear: () => screen.queryByTitle('Clear'),
};

test('opening an empty picker shows choices without Clear', async () => {
  const user = userEvent.setup();
  render(<Autocomplete label="Movie" options={['Arrival', 'Dune']} />);

  expect(picker.field()).toHaveAttribute('aria-expanded', 'false');
  expect(picker.list()).toBeNull();
  expect(picker.clear()).toBeNull();
  await user.click(picker.field());
  const list = await screen.findByRole('listbox');
  expect(picker.list()).toBe(list);
  expect(picker.field()).toHaveAttribute('aria-expanded', 'true');
  expect(within(list).getByRole('option', { name: 'Dune' })).toBeVisible();
  expect(picker.clear()).toBeNull();
  await user.click(within(list).getByRole('option', { name: 'Dune' }));
  expect(picker.field()).toHaveValue('Dune');
  expect(picker.clear()).toBeInTheDocument();
});
```

A required query fails on a missing element. An optional query returns null for absence, including a misspelled name. Reusing the same query after selection catches this mistake. In a real browser, focus or hover the selected field as required, find the Clear button by role and name, verify visibility, click it and check the empty field. DOM presence alone cannot prove that a user can operate the button. For a controlled picker, supply a small stateful harness or assert the promised callback payload.

## Choose a wider test only for the remaining risk

- For an integration, keep related parts real and substitute at the external boundary. Verify both the outgoing address query and the visible suggestions returned for that query. Exercise the public server handler with a controlled upstream when the risk involves status, decoding or persistence.
- For checkout, use the browser, API and storage together. Choose a seat, confirm, sign out, then verify the purchase in a fresh session. A second account must not see the ticket. Giving both accounts an empty order history would hide a broken ownership check.
- When the risk concerns a real provider, such as a configured sign-in redirect, keep that connection live in an appropriate test environment. A fake proves only how the application handles the supplied contract.

## Choose paths the runner can discover

For a project with colocated tests the following tree separates component behavior from tests of individual operations. The example uses `.test`. Apply the project's `.spec` convention or folder name when appropriate.

```text
Autocomplete/
  Autocomplete.tsx
  __tests__/
    initial-state.test.tsx
    page-objects/AutocompletePage.ts
  logic/tasks/loadOptions.ts
  logic/tasks/loadOptions.test.ts
  logic/utils/normalizeQuery.js
  logic/utils/normalizeQuery.test.js
```

A private helper used only to implement selection can stay covered through the picker. Add a direct test for a transformation with its own meaningful boundaries. When relocating an owner, move its local scenarios, fixtures and Page Object with it.

## Check discovery, cost and failure

- When the runner only scans `tests/`, use that tree. Verify the case appears in a list or focused run, then check it actually executed.
- Treat the pyramid as a guide to cost. A small browser fixture may finish before a broad in-process integration. Prefer the shortest reliable route through the risk. There is no fixed ratio of test types.
- For a regression, reproduce the bug with the focused test before the fix when practical. If the fix already exists, temporarily reverse the behavior in an isolated copy or show exactly how the old result violates an assertion. After the fix, run the focused and neighboring cases. Report the actual commands and results.
- Run fast local checks early. Add a narrow end-to-end route where only the complete stack exposes the risk. Schedule an expensive full suite on isolated PR environments, or at a different stage if it slows feedback. Use the project's existing commands and deployment policy.
