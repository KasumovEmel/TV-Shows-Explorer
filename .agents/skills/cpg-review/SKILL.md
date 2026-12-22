---
name: cpg-review
description: Review an architecture change for ownership, dependency cycles, public contracts, file roles and affected consumers.
---

# Review code placement

## Scope

Use the task and diff to identify affected paths, callers and contracts. Find the project rules, tests and commands. Open the skill that owns each decision the diff makes and cite its rule. For a design without an implementation, distinguish risks from reproducible defects. Read [boundary examples](references/boundaries.md) when the diff moves or extracts files.

Apply the guide's shared rules in `../../AGENTS.md` first.

## Rules

- **MUST** — Report violations of **MUST** and **MUST NOT** rules, even when the build passes. Distinguish introduced violations from pre-existing ones. Cite the requirement and evidence.
- **MUST** — Compare the diff with the task. Report behavior changes, renames, moves, deletions and hardening the task did not ask for.
- **MUST NOT** — Treat an unused **MAY** option, a different example name or a justified departure from **SHOULD** as a violation. Never request hardening or restructuring outside the task. For review alone, never edit files or run a formatter in write mode.
- **SHOULD** — Explain the trade-off behind a recommendation. Keep suggestions separate from required fixes.
- **MAY** — Flag a plausible failure as an unverified risk when the triggering conditions cannot be established. State which evidence is missing.

### Trace the change

1. Trace one observable action to a write or result. Identify the owner of each decision, the readers and writers of shared state, and the reset event.
2. Compare callers before and after the change. Re-exports and repeated rows add no independent consumers. Remove one screen mentally and check that others can still work without its private code.
3. Match each new or extracted file to its role and count its consumers. Flag a file, type file or directory that serves one small step of one caller. For new groups, identify the routes, callers or transitions the existing owner could no longer support.
4. For grouped operations, name the shared value, invariant and reason to change. Flag two copies of one behavior that differ only in a policy.
5. Check imports, re-exports, dynamic imports and public signatures against their contracts. Trace runtime cycles through barrels separately from type references.
6. In JS/TS verify that new cross-branch imports use public entries through `~/` and that the alias resolves in type checks, builds, tests and runtime.
7. For UI changes, reject a child importing its parent View or Presenter. Flag a Presenter that calls no hook or only renames props, state mirrored in a ref and a subscription created and released in different places. For a request the diff adds, check one initiator and a stale completion.
8. Check names. A name states what a value holds or what a function returns. Flag a quantity that changes its name or unit on the way, near-identical names for different values and a `use` prefix on a function without hooks.
9. Compare old and new results and errors of touched public operations. Run focused checks in the affected project and report test results separately from inspection.

When the diff changes a View, a hook and a Task together, follow [the search and checkout review](references/contracts.md). Report a counterexample for each disputed boundary.

## Exceptions

An explicit exception applies only when its condition holds. Report existing code that differs from the guide as pre-existing, never as a required fix for this diff.

## Examples and counterexamples

| Scenario | Example | Counterexample and consequence |
| --- | --- | --- |
| A hook calls a generated operation | Accept the direct call for ready-to-use results. Require a Task if every caller must enforce eligibility. | Requiring a Task for every request adds forwarding wrappers. |
| A feature directory is absent | Identify independent callers and the decision they cannot share at the current owner. | Reporting a missing folder alone turns an optional structure into a requirement. |
| A diff for a new button also adds unmount cancellation to an old request | Report it as a change outside the task. | Praising the extra safety hides a behavior change nobody asked for. |

## Verification

List reproducible regressions first, in order of impact. For each one, give the path, line number, conditions, expected result, actual result, smallest fix, and test. List assumptions and optional improvements separately. If you find no defects, say so. State what you did not check.
