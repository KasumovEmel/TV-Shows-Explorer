---
name: cpg-server
description: Find the owner of a server or HTTP contract change. Use this skill for API operations, mapping Task outcomes to HTTP responses, handlers, client generation, data access, caches, pagination and provider response formats.
---

# Find the owner of a server change

## Scope

Trace a parameter from the request to the data source and back. Identify which format changes and its consumers. Use this skill for HTTP, application and provider boundaries. Leave the choice of user feedback to the client. Paths start at the server's `src/` directory, except for the shared contract package.

Apply the guide's shared rules in `../../AGENTS.md` first.

## Rules

- **MUST** — Validate inputs and map Task results to status, headers and body in the handler. Keep framework objects out of Tasks. When workflows share a business rule, put it in one Task under their common owner.
- **MUST** — For OpenAPI, use the generated operation and one shared HTTP transport. Change the contract first, regenerate and check affected callers. Pass cancellation through to the transport. Keep provider-specific formats inside adapters.
- **MUST NOT** — Edit generated files by hand, add a second HTTP wrapper for the same operation or expose provider-specific fields through an unchanged public contract.
- **MUST NOT** — Add or change application-wide middleware or a global error handler for one operation. It changes the responses of every existing route. Map the operation's outcomes in its own handler.
- **SHOULD** — Start with the smallest change that preserves the existing public contract.
- **MAY** — Share a converter across methods of one client inside its adapter.

### Identify the boundary

| Change | Owner | What to keep |
| --- | --- | --- |
| The client sends a new parameter or receives a new status | HTTP contract source, such as `packages/contracts/` at the repository root | Types, client, and handler agree. |
| Read validated request values and convert the result to HTTP | `catalog/handlers/searchShows.ts`, one handler per operation with the same name | Code outside the handler only needs plain data. |
| Change the selection order, checks, or steps | `catalog/logic/tasks/searchCatalog.ts` | Call the Task without an HTTP framework. |
| The provider renames a field and the application format stays the same | `catalog/logic/api/CatalogClient.ts` and its `normalizeShow.ts` | Keep the contracts for lists and individual cards. |
| Change an independent HTML parser | `lib/htmlText/` with a public `index.ts` | The catalog owns the selection rule. |
| Change the lifetime of a cache, session, or snapshot | Storage in the relevant module | Keep data separate and cleanup predictable. |

From another branch, import the public `catalog/index.ts` through `~/catalog`. Inside the module, use only `./` and `../`. Start the built service. A TypeScript path mapping alone cannot resolve the alias.

### Add an operation

1. Find the contract source, generation command, route registration, and consumers.
2. If the protocol changes, update the source and regenerate types, routes, and the client with the project tools.
3. Register the handler the way existing routes do. Pass validated values and dependencies to the Task. Map its result to a status, body, and required headers. Let unexpected errors reach the application's existing error handling.
4. Update consumers of a changed contract. If the operation writes after a long wait, check write access again at the point of the write.

Follow the project's existing setup for dependency injection, startup and shutdown. Read the [catalog API example](references/catalog.md) when the task touches contract generation, a server cache or per-user storage. Read [Map business outcomes to HTTP](references/outcomes.md) when a Task returns several business outcomes.

## Exceptions

A provider-only rename leaves the public protocol intact. Change the adapter and verify its callers. Regenerate the client only when its contract or generation inputs change.

## Examples and counterexamples

| Scenario | Example | Counterexample and consequence |
| --- | --- | --- |
| A provider renames `title` to `name` | Normalize the new field to the existing card title in `normalizeShow.ts`. | Updating only the list handler leaves the detail card broken. |
| A seat has already sold | Return a business outcome from the Task and map it to the documented conflict response in the handler. | Returning a framework response from the Task forces non-HTTP callers to interpret HTTP. |
| A new route needs a JSON error body | Build that body in the route's handler. | A new global error handler turns the default errors of all other routes into JSON. |

## Verification

For a new operation, test its success response and each error response the task defines. If only a provider field changes, give the adapter a sample of the new response and check that existing operations return the same result. If a public response field changes, also check the client. Report the contract source, the boundaries you changed and the checks you ran.
