# Input, requests, cancellation, and retries

Read when the task adds a request that can start again before the previous one ends, such as autocomplete, retry or a session change. A request behind one button needs only the first section. Apply each mechanism only to behavior the task asks for.

## Choose one owner for each request

For a request that starts on a click, use the button handler. For a request that depends on the current criteria, let the handler change the criteria and let the hook start the request. Never start the same request in both places.

For one button, set the pending flag before `await` and clear it in `finally`. Report a failure once. Keep local results in the owning hook. If a shared cache already owns them, subscribe to that cache.

## When requests can overlap

1. Identify each request by an ID or an operation object. Record the input it belongs to.
2. After each `await`, check that the request is current before you change data, errors or the progress indicator. Apply the same check in `catch` and `finally`.
3. When the transport accepts a signal, create one per request and cancel it on an input change. A request that an effect started also ends in that effect's cleanup. An operation the user started survives unmount unless the task says otherwise. For shared work, detach this subscriber and let the shared owner decide when to cancel.
4. For a retry, clear the error for that request and use the current parameters.

## Example for autocomplete

In `SearchField/`, manual input opens the suggestion list. A selection closes the list and puts the label in the field.

| File | Responsibility |
| --- | --- |
| `SearchField.tsx` | Connect the prepared values, list, error, and events. |
| `usePresenter.ts` | Distinguish input, clear, and selection events. Keep the visible text separate from the active query. Trim the input with `text.trim()`. Pass valid input or `null` to the request hook. |
| `logic/hooks/useSuggestions.ts` | Call the generated search operation directly if it already returns the required options. For `null` stop work and clear results. |
| `logic/tasks/loadSuggestions.ts` (only with a rule) | Suppose all pickers must exclude destinations blocked for a product. Receive the product and query, fetch once and enforce that rule. The hook now calls only this Task. |

If the requirements specify a delay after input, cancel the old timer on each text change. For a restriction specific to this form, prepare the error in the Presenter. For a restriction on all searches, put the check in a shared business rule.

## Choose the UI state

| Request state | Result on the screen |
| --- | --- |
| The screen waits for input before it starts a request | Initial state |
| A request is active | Progress indicator for that request |
| The request returns an empty array | A hint for the current filter. The selected value stays visible even without a match. |
| The request fails and no data is available | An error and a retry action |
| A later page fails | Previous pages stay visible. A retry starts at the missing page. |
| The request was canceled or the response is stale | Current data and messages stay unchanged. |

Use one notification path for each current error. Ignore canceled and stale errors.

## Check what the task changed

Pick the cases the task touches. In tests, control the order in which promises finish. A fixed delay can hide a race.

- Overlapping input. Enter A, then B, then A again and finish the first A last. Only the third request controls the data and indicator.
- Selection. The label stays in the field, the list closes and no request starts.
- Clearing or invalid input during a pending request. The list and error disappear and a late result changes nothing.

## Example of a session policy

The session owner handles errors for requests that depend on the session. On 401, it clears the current session. For other errors, it calls the shared handler. A failed login must not end a different session.

If logout fails, keep the screen and session and enable the buttons again. After the server accepts logout, check that the request is current, then clear local data. If the product requires immediate local logout, detach the session first and never restore it on remote failure.
