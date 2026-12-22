---
name: cpg-state
description: Choose where state lives, who reads and writes a Store, and when data resets. Use for derived UI states, shared drafts, invalidation across flow steps, selectors, subscriptions, server caches, pending writes, session changes and coordination across Stores.
---

# Choose the owner of state

## Scope

Use this skill to choose the source of truth, readers, writers and reset event for one value. A screen can own a draft while a feature owns the saved list. Leave business authorization and the order of writes to a Task.

Apply the guide's shared rules in `../../AGENTS.md` first.

## Rules

- **MUST** — Keep one source of truth per value. Derive values with pure selectors. Keep the Store private and expose named operations. Route business changes through a Task.
  - **MAY** — Update shared UI state from a Presenter or hook through a named operation.
- **MUST** — Add new state to the mechanism that already owns the related data. A reducer gains a field and an action. A Store gains a named update. Keep the existing reducer, Store or cache library.
- **MUST** — Define when data resets. A late write must never restore a previous session. Coordinate changes to several Stores in one Task. Keep network calls and dependencies on other Stores outside the Store.
- **MUST** — Compute a value from the smallest reliable input. Distinguish an initial or failed request from a successful empty result. Preserve previously confirmed data when only a later page fails.
- **MUST** — The flow owns its draft. When an earlier choice changes, invalidate dependent steps and in-flight work. Preserve independent answers and allow Back without erasing a valid draft.
- **MUST NOT** — Expose a mutable collection or a general setter across the owner's boundary. A Store cannot depend on React or navigation. The consumer owns subscription cleanup.
- **SHOULD** — Start with the smallest owner that can serve all readers for the required lifetime. Check existing sources before introducing storage.
- **MAY** — Enforce internal consistency in a Store, such as preventing duplicate IDs. A Task decides if the product allows a change.

### Choose the smallest owner

1. **Derive it.** Compute a count from a complete list. If the client has only one page, use the total supplied by the server.
2. **Reuse the source.** If the URL, a parent or a query cache already owns the value, read it there. Avoid a second writable copy.
3. **Keep it local.** A Presenter owns the component's interaction state. A separate hook owns a distinct React behavior such as a cancelable search. Two calls to a local hook give two independent snapshots.
4. **Lift it.** When siblings need the same selection, let their closest common parent hold it and pass values and handlers down.
5. **Use a Store when needed.** Introduce a Store when independent consumers need coordinated updates or the data must outlive a component and no existing owner provides that lifetime. Keep it private in the owner's `store.ts`.

### Add a concern that spans many actions

An audit log, a cache or unsaved-change tracking touches many actions of one reducer. Keep the rules of such a concern in a pure module beside the reducer with its own tests. The module is a justified file for one caller because it changes for its own reason.

- **MUST** — Wrap the reducer instead of editing its cases. The wrapper computes `next = reducer(state, action)`. The module compares `state` with `next` and updates its own field. Existing cases stay as they are. The reducer gains cases only for the concern's own actions. The wrapper takes over the exported name, so callers and tests stay unchanged.

For example, a survey reducer must track which answers changed since the last save. `dirtyAnswers.ts` exports `markDirty(dirty, before, after)` and `clearDirty()`.

```ts
export function surveyReducer(state: Survey, action: SurveyAction): Survey {
  const next = reduceSurvey(state, action) // the former body, plus one new `saved` case that calls clearDirty()
  const dirty = markDirty(next.dirty, state.answers, next.answers)
  return dirty === next.dirty ? next : { ...next, dirty }
}
```

Count the branches you add to an existing function. More than three means the concern is leaking into it. A reducer that repeats the tracking inside every case grows a branch per action and per concern.

### Who may access the Store?

| Caller | Read | Write |
| --- | --- | --- |
| View | Render props or the Presenter result | Send events to handlers |
| Presenter or hook | Subscribe to what the UI displays. Read once for a click. | Call an exposed UI action such as opening a shared sidebar. Delegate business changes to a Task. |
| Task | Read a snapshot through a plain operation | Call the owner's update methods, including updates across owners in a defined order |
| Selector | Compute from the supplied snapshot | None. Keep it pure. |
| Utility, HTTP client or another Store | Receive the required values as inputs | Return a result to the caller. Never reach into the Store. |

## Exceptions

If a click exports the current selection, read it once at click time. If the user confirmed a particular preview, export that snapshot instead. A button showing a live count still needs a subscription to the count.

## Examples and counterexamples

| Scenario | Example | Counterexample and consequence |
| --- | --- | --- |
| Two sibling panels share a selection | Call the local hook once in their parent and pass values and handlers down. | Calling it in both panels creates independent selections. |
| The active account changes | Reset the old snapshot and reject late writes from the previous session. | Clearing the list alone lets a late response restore another account's data. |
| A screen with `useReducer` needs one more behavior | Add the field and action to that reducer. | Migrating the screen to a Store library rewrites every consumer for one behavior. |

Open a reference only for its case.

- [Derive screen state](references/derived.md) when a screen must tell loading, an error, an empty result and a filtered result apart.
- [Invalidate dependent steps](references/flow.md) when a user can change an earlier answer of a multi-step flow.
- [Choose the lifetime](references/ownership.md) when the task moves a value to a common parent, route, cache or Store.
- [Read and change a private Store](references/favorites.md) when the task creates a Store or adds a reader or writer to one.
- [Coordinate writes and resets](references/concurrency.md) when the task adds a second screen that writes the same shared data, or a reset across Stores.

## Verification

Report the owner and path, the source of truth, readers, permitted writers and reset event of each value the task adds. If the task adds a shared writer, check a second consumer and a failed write. If the task adds a reset, check a late response after it.
