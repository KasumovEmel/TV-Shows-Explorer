# Behavior checklist

## Review a test before accepting it

- Name the bug that should make this test fail. Does the example start in a state that can expose it? A page reset needs a page other than 1. A persistence check needs a read after the write.
- Follow the public action to the assertion. A spy on an internal hook cannot prove the serialized request. A stubbed success cannot prove persistence. Identify which dependency owns the untested behavior.
- Check that expected values come from the contract. An assertion that reruns the same converter can repeat the bug. A stale locator can satisfy an absence check. Exercise the same locator in a state where it must succeed.
- Identify the signal that proves processing finished. Check that the runner includes the case, even after moving files. Verify a passing run without retries and review the first failure if a retry passed.

## Choose behavior cases

Choose rows that match the contract you change. Record the original result. After the change, run the same call again.

| Change | Normal case | Edge case or failure |
| --- | --- | --- |
| Button or autocomplete | The current action releases its flag on success and failure | Invalid input cancels work and sends no request. Previous completions cannot clear new state |
| Change a criterion | From page 3, return to page 1 and keep the query. | A second click does not start another request. |
| Run an async request | The latest result appears. | For A, B, A, ignore late data, errors, and completion from the first A. |
| Load pages | Append pages in order. | Reject a page with the wrong number. Retry from the missing page. |
| Write data in a session | Both readers see the result the server accepted. | After sign-out, the old session cannot read or change data. |
| Cache a result | The same key returns the saved result. | A different set of server parameters cannot reuse that response. |
| Subscribe | The user sees updates. | After unsubscribe and remount, exactly one listener remains. |
| Read data only on a click | Change A to B without a click. The change alone causes no render. The original handler reads B on click. | A visible count still updates. A confirmed preview of A still exports A. Check that `useCallback` lists every reactive value it captures. |
| Change the UI | Mouse and keyboard actions give the same result. | Check another locale, reduced motion, nearby screen sizes, and focus return. |
| Change an API contract | The client accepts a successful response. | On failure, keep the status and headers. Show one notification. |

## Run checks and wait for results

Check the package manager, scripts, effective TypeScript configuration and tests. After edits, run the project formatter, then static checks. If the project defines `format` and `check`, run them in that order. Fix remaining errors and repeat the checks. For a review without edits, choose checks that do not write files.

Check whether the main command covers unit tests, browser tests and comparison of generated files. Run missing checks separately, including `test:unit` and `api:check` where defined. Never edit generated files by hand.

Wait for a promise, an event, a frame through `requestAnimationFrame`, an animation to end, or a specific state. Never hide a race with `sleep`, `waitForTimeout`, or an arbitrary `setTimeout`. If the interval itself matters, use a clock you control. For example, test a search delay and cancel the previous timer.
