# Choose an import path

`~/` starts at the current package’s `src/`. A branch contains the owner and the files that move with it. Ownership determines the import path. Directory depth has no effect on this decision.

| Target | Required path | Example |
| --- | --- | --- |
| A local file or a private child of the owner | Relative to the current file | `./usePresenter`, `./Results` |
| A shared step of an ancestor in the same branch | Relative to the current file | From `logic/hooks/` to `../tasks/loadPage` |
| A branch that can move independently | Public entry point through `~/` | `~/app/components/OrderCard`, `~/lib/http` |
| A package or built-in module | Module name | `react`, `@scope/contracts`, `node:url` |

Apply the same rule to `import`, `import type`, re-exports, and dynamic `import()`. Within a branch, never use `~/`. Across branches, never use relative paths or other aliases for `src/`.

### Example for `src/app/pages/OrdersPage/OrdersPage.tsx`

```ts
import { Results } from './Results';
import { usePresenter } from './usePresenter';
import { OrderCard } from '~/app/components/OrderCard';
import type { Order } from '~/catalog';
```

A public entry point exposes the operations and types that other branches can use. The screen imports `~/app/components/OrderCard`. The card imports its own `./usePresenter`. An import of `~/app/components/OrderCard/usePresenter` from the screen breaks the boundary. Children receive data and handlers from the parent through props.

A child must never import its parent's View or Presenter, even without a cycle. From `Results/`, reject `../SearchPage` and `../usePresenter`. Pass the value or handler through props. A shared Task at `../logic/tasks/loadPage` inside the same branch is valid.

In the other direction, `SearchPage` imports `./Results`. It cannot skip a level to import `./Results/Row` or read the child's Store or `logic/`. If the page also uses the row, move it to `SearchPage/components/Row/` and update both callers.

## Dependencies by role

Read the table from caller to dependency. A permitted call still needs the proper public entry and a reason to exist. Inside a branch, a private function stays with its own operation.

| Caller | Permitted dependencies | Keep outside this role |
| --- | --- | --- |
| View | Its Presenter, child UI, styles, props, types and pure formatters | Queries, Store access, application hooks, domain decisions and imperative navigation |
| Presenter | Hooks, utilities, Tasks, public state operations, Router, UI services and library entries | Another Presenter, transport details and business rules |
| Internal hook | Other hooks, utilities, a Task or a direct generated operation, subscriptions and UI state actions | Parent internals, private Stores, duplicate requests or business writes |
| Task | Plain library calls, compatible technical utilities, API operations, public state operations and other Tasks without cycles | React, DOM, Router, notification text, HTTP framework context |
| Technical utility | Arguments and technical dependencies appropriate to the caller | Hidden Store access, business policy and orchestration |
| Selector | Supplied snapshot and pure calculations | Writes, subscriptions, network, clocks and side effects |
| Store | Its state, pure updates, selectors and subscription bookkeeping | Network calls, React hooks, other Stores and implicit calls to the next step |
| API client | Generated operations, transport, serialization and injected settings | UI behavior, Store access and business decisions |
| Server handler | Contract validation, Task and mapping its outcome to HTTP | Provider parsing and product decisions |
| Library provider adapter | Provider SDK or transport and the contract defined by the core | Pages, application state and product rules |
| Library consumer adapter | Core operations and types, React for a React binding | Provider payloads, page imports and private application state |
| Library core | Platform APIs, injected dependencies, independent technical libraries | Adapters, screens, application settings and its own public index |
| Router | Route configuration, public screens and flow entry points | Private steps, direct data writes and business rules |

A UI-only operation can open a shared sidebar. A business write such as adding a favorite goes through a Task. When a hook only needs the server response, call the generated operation directly. When a Task must apply a rule, let it make the request once. A pure selector can share a numeric calculation with a Task, but a DOM utility belongs only to the UI.

## Find an import cycle

Each arrow represents a static import or re-export.

`OrderCard.tsx → utils.ts → catalog.ts → OrderCard.tsx`

The card needs only a number format. Another function in `utils.ts` imports the catalog. A different alias cannot break this cycle.

1. Extract `formatCount.ts`. Give the function a numeric input.
2. Pass the list to the selection function. Return data from that function.
3. Import the component in the View.
4. Check all three paths again.

A return value or a callback creates no reverse import. `import type` links source files but disappears at runtime. Export the shared type from the contract owner. Check for a separate import of a runtime constant.

After a move, check case, internal and external consumers, re-exports, and tests. Inside a branch, import local files directly to avoid a cycle through its own `index.ts`. Two branches under the same client module still use `~/` between them.
