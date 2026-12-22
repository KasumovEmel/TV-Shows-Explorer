---
name: cpg-tasks
description: Define a business action as a plain function called a Task. Use this skill to choose between direct API calls from hooks and Tasks, and for business rules, outcomes, cancellation, dependent steps, retries, pagination, optimistic updates, errors and rollback on the client or server.
---

# Define the boundary of a Task

## Scope

Use a Task when callers depend on a business decision, a required sequence or a shared outcome. Name the inputs, permitted changes, failure modes and point of success. Leave request progress, messages, focus and navigation with the UI.

Apply the guide's shared rules in `../../AGENTS.md` first.

## Rules

- **MUST** — Define one public operation callable with plain data and dependencies. Enforce the rule for every caller. Preserve the public signature and error contract of an existing Task.
- **MUST** — Give each action one path to the API. Use a Task for a business decision or required sequence.
  - **MAY** — Call a generated operation directly from a hook for ready-to-use data.
- **MUST** — When a Task accepts a cancellation signal, report cancellation as its own outcome, never as an error or an empty result.
- **MUST NOT** — Depend on React hooks, DOM nodes, the Router or HTTP framework objects. Never convert an error to a successful empty array.
- **SHOULD** — Name the operation with a verb and return the simplest result the caller can use. Read [results, failures and cancellation](references/outcomes.md) when the task adds an expected outcome that callers branch on, or cancellation, to a Task.
- **MAY** — Compute locally, call one or more API operations, invoke other Tasks without cycles or update a Store. Even one caller can need a Task.

### Choose a path and dependencies

Use `<owner>/logic/tasks/<verb>.ts` at the closest common owner of the actual calls. In an existing group such as `app/logic/favorites/`, create `tasks/changeFavorite.ts`. For a split, keep the Task in `<verb>/index.ts` with its private steps beside it.

Use `./normalizeBooks` for a local step. Import generated operations through their public entry point, for example `~/api/generated/catalog`. The Task chooses the operation and parameters. The shared transport owns headers, credentials and status handling.

Keep transport, clock and storage replaceable in tests. Keep parameter preparation private. A step that solves an independent problem can become a separate Task.

### Run the steps

1. Check the preconditions. Start a dependent step only when its prerequisite succeeds. If other operations can continue after one fails, you can use `Promise.all` for independent operations.
2. When the Task receives a cancellation signal, pass it to the transport. When operations can overlap, check after each wait that the operation is current before a write.
3. For several Stores, call public methods in the required order.
4. Apply the change after confirmation. After any required compensation, report failure through the operation's documented error or outcome.

## Exceptions

For an optimistic update, save the confirmed snapshot and identify the operation. Roll back only a failed current update. Read [updates and rollback](references/transactions.md) when the task asks for optimistic updates, ordered pages or a required order of writes.

## Examples and counterexamples

| Scenario | Example | Counterexample and consequence |
| --- | --- | --- |
| Change a genre | `selectGenre` keeps the query and resets the page to 1. The hook loads the new criteria. | Resetting only in a menu click handler leaves a second caller, such as a filter chip, on the old page. |
| Load the first or next page | One `loadSearchPage` Task can serve both requests when callers need the same rule and the resulting data. | Returning after changing the page number reports success before data arrives. |

Read [direct API calls and Tasks](references/api-calls.md) when the task adds an API call that no hook or Task makes yet.

## Verification

Call the new or changed Task without React. Check its success result and each error or outcome the task introduces. If the task adds dependent writes, fail each added step once and check what persists. If the task adds a request, confirm that one owner starts it.
