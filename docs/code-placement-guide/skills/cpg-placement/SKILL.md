---
name: cpg-placement
description: Choose the owner, file path, and public entry point for code. Decide when to keep code local or add features, flows or modules. Use for allowed dependencies, named exports, index.ts, relative and cross-branch imports, shared logic and component moves.
---

# Choose a place for code

## Scope

An **owner** controls a result and the lifetime of its data. A **branch** includes the owner and the files that move with it. You can remove those files with the owner. A **consumer** uses the result and defines what it needs.

Use this skill to choose a file, directory or public entry point for code the task adds, or to move code that gains a second consumer. A behavior change with the same owner stays in its current file. Existing files keep their paths.

Apply the guide's shared rules in `../../AGENTS.md` first.

## Rules

- **MUST** — When a second independent consumer appears, move the whole branch to the consumers' closest common owner and preserve its public contract.
- **MUST NOT** — Create a feature, flow or module for a hypothetical future caller.
- **SHOULD** — Try the parent component, screen or Task first. Before a move, show the current paths, consumers, problem, smallest alternative and files that move together.
- **MAY** — Keep a minimal tree for the entire project. A feature can stand alone, a flow can use a feature, and a module can consist of pages alone. Read [the smallest working tree](references/roots.md) only when the task starts an application or adds a directory directly under `src/` or `app/`.

### Files and directories

Add structure by the number of consumers. Fewer files is the correct result for a small component.

- **MUST** — A component without a Presenter, hook or child is one file, `Name.tsx`. Give it a `Name/` directory with `index.ts` when it gains a second source file. A style or test file beside `Name.tsx` does not count. The import path stays the same.
- **MUST** — Keep a props type in the component file until another file imports it. Use `types.ts`, `*.types.ts` or `types/` at the contract owner only for public types that two or more files import. Keep shared internal types in `logic/types/` or beside the private steps of a split Task. Existing types stay where they are unless the task changes their owner.
- **MUST** — Create a role directory with the first file that needs it. A Task or provider adapter always needs one. A utility or hook needs one when it has several consumers or owns a resource with its own lifecycle. A small step with one caller stays in the caller's file. Put Tasks in `logic/tasks/`, domain-specific provider adapters in `logic/api/`, hooks in `logic/hooks/` and technical utilities in `logic/utils/`. Inside a logic group omit the extra `logic/`. Fix legacy helpers in place. Never put new or extracted files in `helpers/`.
- **MUST** — Keep private children beside their parent. Share components through `components/` at the closest common owner. Import only direct children through public entries. Never import a parent View or Presenter from a child.

### Imports and public entries

- **MUST** — In JS/TS import public entry points of other branches through `~/`, rooted at the current project's `src/`. Within a branch use `./` or `../`. Import packages by name.
- **MUST** — Check direct imports, re-exports, dynamic imports and type references. Trace runtime cycles separately. A callback alone creates no reverse import.
- **MUST** — Export only named public values and types from a barrel. Keep Presenters, Store instances and private helpers internal. Inside a directory, avoid importing its own barrel.
  - **MAY** — Implement a split Task directly in its own `index.ts`.

Read [Import paths](references/imports.md) when the task adds an import between two branches or has to break an import cycle. Read [Public exports and module boundaries](references/exports.md) when the task adds an `index.ts` or an import between two modules.

### Find the owner

1. Describe the expected call or user action. Find the implementation by symbol, route, data key, or test.
2. Trace re-exports, props, render functions, and callbacks to the consumers.
3. Count independent branches. A hundred rows in one list count as one consumer. A re-export adds none. Two pages that can remove a card independently count as two.
4. For data, identify the event that resets it. Check root names, case, extensions and module resolution against the project.

### Decide whether to group code

- **MUST** — Start with screens and components. Add a group only when the current owner cannot keep related behavior together. Use `features/` for a capability shared by independent callers and `flows/` for progress across screens toward one result. Each exposes its own `index.ts`.
- **MUST** — Introduce `modules/` only when independent scenarios in one business area are hard to find among unrelated code. A client module has no aggregate entry point.

Read one of these only when the task adds a directory under `features/`, `flows/` or `modules/`. [Features](references/features.md) own one capability with shared rules. Shared rendering alone calls for a component. [Flows](references/flows.md) own one attempt across dependent screens. A sequence of requests can stay in a Task. [Modules](references/modules.md) bring scattered scenarios of one business area together.

### Choose a path

Paths below start at the owner unless an example names it.

| Responsibility | Required JS/TS location and example name |
| --- | --- |
| Private child of one parent | `Name.tsx` beside the parent. With several source files, `Name/Name.tsx` and `Name/index.ts` |
| Component for several child branches | `components/Name.tsx`, or `components/Name/` with an entry point |
| Component state, effects, refs and handlers that decide | `usePresenter.ts` beside the View, or a named hook in `logic/hooks/useName.ts` |
| Pure preparation for one View or one caller | A function in the caller's file |
| Technical step with several callers under one owner | `logic/utils/formatDuration.ts` |
| Business rule, shared domain calculation or independent action | `logic/tasks/selectGenre.ts`, `logic/tasks/discountRule.ts` |
| Private step of one Task | In the Task file. After a split, beside `index.ts` in `logic/tasks/loadBooks/` |
| Technical step for several Tasks, independent of any specific provider | `Library/logic/utils/buildAuthorIndex.ts` |
| Provider for one server module | `logic/api/CatalogClient.ts` with its converter beside it |
| Independent technical capability | `src/lib/<name>/` with a public `index.ts` |
| Local Store or styles | `store.ts` or the component's style file |

Use the closest test for the same role as a guide. If no such test exists, put `selectGenre.test.ts` beside the operation. Test private steps through the public entry point.

## Exceptions

Inside `app/logic/favorites/`, add `tasks/addFavorite.ts`. The existing `logic/` already groups the code. A second `logic/` would be redundant. Outside JS/TS, preserve ownership using the project's module system.

**Python example.** In a project with `orders/services/`, add `submit_order.py` there and keep `_build_payload` private. If the steps move into a package, preserve `from orders.services.submit_order import submit_order` through `submit_order/__init__.py`.

## Examples and counterexamples

| Scenario | Example | Counterexample and consequence |
| --- | --- | --- |
| A card now needs the status badge of a list row | Move its markup and styles to the nearest common `components/StatusBadge.tsx` with `status-badge` classes. Both render it. | Importing it from the row's folder ties the card to private files. A copy under a `card-status` prefix needs every look change twice. `order-row__status` in the shared badge names a list row inside a card. |
| A form sends two dependent requests | Keep the sequence in one Task. | Creating a flow just for the requests adds a folder without any cross-screen progress to own. |
| A badge renders one prop through one formatter | One file holds the View, its props type and the formatter. | Adding `index.ts`, `types.ts` and `logic/utils/` spreads one small component over several files. |

## Verification

If the task moves code, remove one consumer in your head. All other consumers must keep their imports, state and results. If unused code remains after the last consumer disappears, reconsider the owner.

Report each new or moved path with its consumers and reason. If the file tree is unavailable, state the assumption behind each proposed path. Do not describe a proposed file as an existing file.
