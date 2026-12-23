---
name: cpg-testing
description: Design, write and review unit, component, integration and end-to-end tests, fixtures, async races and regressions.
---

# Write and review tests

Plan tests before implementing a feature or fixing a bug. For a test-only request, keep production code unchanged and report a failing behavior. Use the [behavior checklist](references/checks.md) to review coverage.

1. State the risk as one action and outcome. For example, entering Main must request Main and display the returned streets. Identify which part of this could break, including a second consumer of a shared component.
2. Check the existing assertions, fixture values and runner paths. Follow [test examples and placement](references/writing-tests.md) for a rule, component, Page Object or whole workflow. Reuse an existing case if it would fail for the right reason.
3. For a feature with an API, use [the address form example](references/address-form.md). Keep the request builder and response mapping real. Check each direction separately. Include validation, rejection or retry when relevant.
4. For a timer, cancellation, stale completion or parallel run, follow [deterministic testing](references/deterministic-tests.md). Name the event that makes the final assertion meaningful.
5. Check discovery and run the focused case. Confirm that a known defect breaks the expected assertion when feasible. Run neighboring consumers. Report actual results and remaining risks, including substituted services.

- Before changing behavior, name the starting state, action, observable outcome and regression. Read existing assertions. Reuse coverage or add the fastest test that can expose the defect. Keep the failing interaction real. Use the runner's discovered paths.
- Test reusable UI independently. In a feature, check the outgoing request and the result of a controlled response. For a bug, reproduce the failure where possible, confirm its cause, then rerun the case and affected consumers. Report what the substitute leaves untested.
- After edits, run the project formatter, then static checks. Fix errors and rerun checks. Test changed behavior separately, including success, a boundary and failure. For requests test cancellation and late responses. Report unrelated failures, blockers and unchecked outcomes.
