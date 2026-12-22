---
name: cpg-functions
description: Decide whether to keep code in place, extract a function, group operations, or split a file. Use this skill to refactor helpers and utilities or decide visibility and Task boundaries.
---

# Decide which functions belong together

## Scope

Decide whether a step needs a name, a separate function, a file or a shared owner. Record its input, result, errors and permitted effects. Find real callers and similar functions. For a small fix, change the existing implementation at its owner.

Apply the guide's shared rules in `../../AGENTS.md` first.

## Rules

- **MUST** — Group operations only when they share an owner, value or protocol, invariant, dependencies and reason to change. Split independent responsibilities and lifetimes. Preserve one public call when splitting a Task.
- **MUST** — Keep a private step with its Task. When several Tasks share a technical step that decides nothing about the domain, such as formatting a date, parsing a string, retrying a request or indexing records by ID, place it in the closest common owner's `logic/utils/`. A shared business rule belongs in a Task. That includes a domain calculation two screens need: put it in `logic/tasks/` at their closest common owner, in a file named after the concept such as `discountRule.ts`. Both callers import that file. Never add a file that only re-exports it.
- **MUST** — When one requirement changes two implementations together, keep one implementation at their closest common owner. Read [function groups](references/grouping.md) when the task splits or merges files of functions, or merges two hooks that differ in one policy.
- **MUST NOT** — Merge rules that change for different reasons because their code looks identical today. Tests alone do not justify exporting a private step.
- **SHOULD** — Keep obvious expressions such as `items.length === 0` inline. Name the value `isListEmpty` if the condition needs a label.
- **MAY** — Extract a step for one caller when it has its own rule, failure conditions or testable result. For example, `findNextItem` can skip items from other categories.

### Identify the owner

| Decision | Location for the first implementation |
| --- | --- |
| Apply a business rule for every caller | `logic/tasks/selectGenre.ts` under the owner, even for one expression |
| Choose the time of a UI action, change a flag, or control focus | A handler in `usePresenter.ts`. An independent React lifecycle with state or cleanup belongs in `logic/hooks/useSuggestions.ts`. |
| Format a label or run a technical step | A function in the caller's file. With several callers, `logic/utils/formatDuration.ts` under their common owner. |
| Prepare the arguments or result of one Task | A private function in the Task file |
| Convert data from one provider | Inside the provider adapter or in a file beside it |
| Hide a replaceable service or a family of operations independent of the screen | `src/lib/storage/` or `src/lib/dates/` with its own public entry point |

Function purity and call count alone do not determine the role. Separate independent decisions before you choose a file. A utility never reads a private Store or starts the next business step. Its caller decides when an effect such as `focusField(element)` runs.

### Decide how many files to create

Start with one public operation in a file of the same name. Apply the first relevant rule.

1. **Split independent operations.** If the owners, roles, reasons for change, or data lifetimes differ, use separate files. If one import creates a cycle or starts unrelated initialization, split the file.
2. **Keep a private step near its caller.** If only one caller needs a step, keep it in the same file. A business rule is the exception and becomes a Task.
3. **Group operations on one value or protocol.** Name the file after the value. Read and write operations for one key and one format fit in `currentTab.ts`. Two keys in the same storage do not qualify.
4. **Otherwise, use one file per operation.** If only one Task needs those files, replace `loadBooks.ts` with `loadBooks/`. Put the Task in `index.ts` and its private steps in adjacent files. Keep the public call intact. Remove the old file. Then check import resolution.

## Exceptions

For an algorithm fix in `logic/helpers/`, keep the file in place. For a split of `helpers/utils.ts`, treat each extracted file as new. Use the role directories above even if every existing file is in `helpers/`. Update callers without a second implementation.

## Examples and counterexamples

| Scenario | Example | Counterexample and consequence |
| --- | --- | --- |
| Read and write the current tab | Keep the key and its format together in `currentTab.ts`. | Adding an unrelated key couples operations that change independently. |
| `loadBooks` and `refreshBooks` both index books by author | Share `Library/logic/utils/buildAuthorIndex.ts`. Keep publication rights in a Task. | Importing one Task's private step from the other breaks the second Task when the first is removed. |
| Two screens keep the same list and differ in who may be added | Share one hook and pass the admission rule as a parameter. | Two copies of the hook drift apart with the next change to the list. |
| Two screens compute the same discount | Both import `app/logic/tasks/discountRule.ts`. | `app/logic/utils/getDiscount.ts` behind a re-exporting `app/getDiscount.ts` files a domain rule as a technical step and adds a layer without a contract. |

## Verification

Explain why the functions change together or why they need separate files. If the task splits or merges existing functions, run the tests of their public calls. Report the final paths and the permitted consumers of each new export.
