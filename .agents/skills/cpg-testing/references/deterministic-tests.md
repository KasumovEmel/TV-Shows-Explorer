# Test async behavior and isolate state

## Control the condition that causes the failure

Set up the signal before triggering the action that can emit it. In a browser test, register the route or start observing the request before typing or clicking. Wait for the event, promise or visible state that proves the next step can start. Use retrying UI assertions for DOM updates and a controlled clock when a timer is itself part of the rule.

| Risk | Set up and trigger | Check after the trigger |
| --- | --- | --- |
| Response arrives out of order | Hold request A at the test boundary, start B and resolve B, then release A | B remains visible after A finishes. Run a second case with A completing first to check B stays pending |
| Query repeats in the order A, B, A | Give each request a different controllable response | The third result remains visible after the first A resolves. Matching query strings alone cannot identify it |
| Cancellation on clear or navigation | Start a request, confirm it reached the boundary, then clear the field or leave | Observe cancellation when it is a contract, and check that late completion neither restores results nor reports a user-facing error |
| Retry after failure | Return a controlled error, verify the recoverable state, then respond successfully to retry | Retry sends the intended input exactly once and progress clears. Old data survives when the feature promises that behavior |
| Debounce or expiry | Freeze the clock before the action, advance to just before the threshold, then cross it | Work is still pending before the threshold. Only the current action runs when the clock crosses it |
| Duplicate submission | Hold the first write open and trigger the second action through the same public UI | The intended number of writes starts. The operation recovers on failure and the user can retry where allowed |

For out-of-order results, check loading and data in the orders that can break them. To catch an old completion clearing a new spinner, complete A while B is still pending. To catch an old result overwriting a new result, complete B first. Where the browser genuinely aborts the older request, use a controllable dependency to verify the stale-completion guard separately if the transport may still resolve. Keep a test of the contract that actually changed.

## Drive a race with independently releasable responses

Use this sequence for a search integration. Each awaited checkpoint is a request event, a controlled completion, or an observable result from the real feature.

```text
Set up a route or fake transport that holds responses by request instance.
Start the old search and wait until the test captures its request.
Start the new search and wait until the test captures its request.
Release the new response with a distinctive record and await that result.
Release the old response with a different record and await its processing.
Verify the new record is still shown and the old record is absent.
```

At the last step, a negative assertion immediately after releasing the response can pass before the buggy continuation runs. Wait for the old request to complete and for the relevant UI or task barrier to settle. If there is no reliable browser-level signal, test the race at the task or hook boundary where both completions can be awaited. Release gates and clean up routes, subscriptions and servers even when an assertion fails.

## Decide when to run the test

Choose a stage by the delay between the change and a useful failure. A shared UI component can pass the changed feature's checks and break another consumer. Start with a fast component case and cover the affected interaction in that consumer. Use the existing pipeline.

| Stage | What it catches | Cost to consider |
| --- | --- | --- |
| Local work or pre-commit | An input rule, component state or small integration fails while the author still has context | A long or externally dependent suite discourages frequent runs |
| Pull request | A regression can block merge even if the changed feature works | Separate competing data or environments. A retry or new revision repeats the wait |
| Nightly on the shared branch | One environment can cover expensive workflows by the next morning | The defect has merged. Identify the change and plan a fix or rollback |
| Release candidate | Compatibility of the assembled release | Late discovery means restoring context and repeating review and verification |

A large suite that takes hours can justify splitting by stage. Keep fast and reliable checks close to the edit. Preserve critical live paths when mocks cannot expose their failures. Follow the project’s existing CI policy.

## Keep runs independent

- Give each test its own starting state. A fresh browser context isolates cookies and browser storage. Tests updating the same database still need separate accounts, records, transactions or instances. Avoid using one test to create data for the next.
- Use explicit fixtures at service boundaries. Give records distinct identifiers and values so a stale result or data leak stays visible. Include only fields the scenario requires plus realistic contract defaults. Keep fixture identifiers and credentials synthetic.
- For a full workflow, keep the browser, API and persistence involved when their interaction is the risk. Drive the route through public actions. After a successful write, reload or read from a new session where persistence is part of the promise. Test ownership with a separate account. Close sessions and dispose of test-owned resources after the case.
- Reproduce failures with the smallest command. Compare one isolated run with a run alongside neighboring cases if order or shared state is suspected. Fix the race, selector or setup that caused the failure. Treat retries as evidence of intermittent behavior and report it alongside real failures.
