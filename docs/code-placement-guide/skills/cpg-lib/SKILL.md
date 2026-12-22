---
name: cpg-lib
description: Decide when a local utility in logic/utils needs a library and how to separate its core and adapters. Use when a task creates or changes a library, such as SDK integration, platform APIs, storage, subscriptions, dependency injection and public library contracts. Not needed to call an existing adapter, hook or client.
---

# Choose a library boundary

## Scope

Use a library for a technical capability that can be described and tested independently of its consumer. Start with a real caller, its inputs, expected result and what can change independently. Leave business decisions, screen labels and shared product state with their owners. Close this skill when the task only calls an existing adapter, hook or client and leaves its boundary alone.

Apply the guide's shared rules in `../../AGENTS.md` first.

## Rules

- **MUST** — Place independent technical libraries under one `src/lib/` per application. Give `src/lib/<name>/` one purpose. The core owns technical operations, results and resource lifetimes. Adapters translate provider formats or expose operations through a consumer interface such as a React hook. Keep product decisions with the consumer.
- **MUST** — Start with a public `index.ts` and the operations callers need. Add `core/` and `adapters/` only where there is a real separation of responsibilities. Extract a package only for a real external consumer.
- **MUST** — Supply environment settings and replaceable dependencies at the application entry point. Keep app-specific imports out of the library core. Bind resource cleanup to the lifetime of the owner.
- **MUST NOT** — Import a product Store or screen into the core or leak provider-specific formats through the public contract.
- **SHOULD** — Start with a flat directory when a few operations already return exactly what callers need. Read [the extraction criteria](references/libraries.md) when the task creates a directory under `src/lib/`.
- **MAY** — Add a consumer adapter when a hook needs the service. Expose a plain operation when a Task needs it.

### Choose the owner

| What needs to change? | Where to make the change |
| --- | --- |
| The address label in a checkout form | The form's own file, or `logic/utils/formatAddress.ts` once several files need it |
| Whether the shop delivers to this address | A Task in `logic/tasks/` |
| How several screens share saved addresses and pending changes | Their common owner or a feature with its own public actions |
| The catalog provider's product fields | The catalog's `logic/api/` adapter |
| How coordinates and addresses are obtained, including permission and lookup errors | `src/lib/location/` |

### Connect the caller

1. Decide who creates the instance, supplies settings and releases it. Read [configuration and dependency injection](references/configuration.md) when the task adds a setting or an injected dependency to a library.
2. Choose a plain operation for a Task and a React binding only where a hook needs it. Read [callers, imports and public entries](references/dependencies.md) when the task adds a second public entry to a library.

## Exceptions

One consumer can justify isolating an SDK with its own setup and cleanup. Several callers can share a utility when they only need one transformation. Caller count alone does not determine the boundary.

## Examples and counterexamples

| Scenario | Example | Counterexample and consequence |
| --- | --- | --- |
| A geocoder renames a field | Update the provider adapter and preserve the address contract. | Mapping it only in checkout leaves the saved-address screen reading the old field. |
| The shop changes its delivery area | Change the eligibility Task. | Rejecting addresses in the location core also filters valid addresses out of a contact form. |

Read [core operations, I/O and cancellation](references/core.md) when the task writes a core operation. Read [provider and consumer adapters](references/adapters.md) when the task adds a provider adapter or a React binding to a library.

## Verification

For a new library operation, replace one dependency in a test and check its success result and each failure the contract defines. If the task changes a provider field, check that only its adapter changes. If the task adds disposal, confirm that disposing one instance leaves other consumers working.
