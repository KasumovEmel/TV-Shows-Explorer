---
name: cpg-client
description: Assign UI behavior to a View, Presenter, hook, Store, or Router. Use to decide what stays in usePresenter and when to extract a custom hook. Covers View contracts, forms, screens, event handlers, requests, navigation, startup, providers, session listeners, component identity and effect cleanup.
---

# Trace a UI change

## Scope

Trace the user action through the route, JSX, handler and data source to the result on screen. Change only the roles whose behavior changes. Follow the nearest component's naming. Leave business decisions to Tasks and shared data to its owner.

Apply the guide's shared rules in `../../AGENTS.md` first.

## Rules

- **MUST** — Create `usePresenter.ts` only when the component needs its own state, effects, refs or handlers that make decisions. Keep it beside the View with the styles and private assets. Only its View calls it.
- **MUST** — Render props and call pure preparation functions directly in the View. Pass data and callbacks through props. Business rules belong in Tasks callable without React.
- **MUST** — Return from a Presenter only the fields and named actions its View uses. The View reads unchanged props itself. The Presenter interprets UI states and maps outcomes to feedback. Keep controllers and timers inside the owning hook.
- **MUST NOT** — Create a Presenter that only renames or forwards props. Never forward an entire hook result to the View.
- **SHOULD** — Start with local state, refs, effects and handlers in `usePresenter`. Extract a hook to `logic/hooks/` when a React behavior has its own inputs, result and lifecycle. Name it after that behavior, such as `useSuggestions`.
- **MAY** — Extract a hook for a single consumer when the behavior owns a resource or distinct lifecycle. File length and React API names alone do not justify splitting.

### Assign responsibilities

| Responsibility | Owner and path |
| --- | --- |
| Show data, connect events, define HTML semantics and call pure formatters | View in `Name.tsx` or `Name/Name.tsx` |
| Hold state, run an effect, handle an event with a decision or choose a navigation target | Presenter in `Name/usePresenter.ts` |
| Manage a React lifecycle with its own state and cleanup | Hook in `Name/logic/hooks/useSearchPage.ts` |
| Apply a business rule | Task in `logic/tasks/` under the owner. This function works without React. |
| Describe domain data or keep a shared mutable snapshot | Entity type under the contract owner. A shared Store can use `store.ts` under the data owner. |
| Match a URL to a screen or change the current route | Router, for example `app/pages/Pages.tsx` |

Read [View, Presenter and hook contracts](references/contracts.md) when the task adds a screen that shows the loading, failure and empty states of a request. Read [Presenter or separate hook?](references/presenter.md) when the task extracts a hook from a Presenter or makes one hook call another.

### Keep component state minimal

Before writing a hook, name the smallest state that describes the requirement.

1. Derive a value during render from props and existing state. Never mirror it in a second `useState` or a ref.
2. Give each fact one holder. Use `useState` for a rendered value and a ref for a value that never renders. Never keep both for one fact.
3. Create and release a subscription in one effect. A handler that subscribes while an effect unsubscribes splits one lifetime across places.
4. Replace state instead of mutating an object in a ref to drive rendering.
5. Never add a `mountedRef` to silence callbacks after unmount. It also drops the parent's notification. When the task requires cancellation, the owner of the operation cancels it.
6. Operation tokens, session counters, phase machines and optimistic holds appear in the references. Use them only when the task explicitly requires that ordering or behavior.
7. When code branches on a state, give each state the requirement names its own variant, such as `{ phase: 'idle' } | { phase: 'resizing'; startWidth: number } | { phase: 'cancelled' }`. Never let one `null` mean both "not started" and "cancelled". Minimal means no redundant facts, not fewer variants than the requirement has.

### React boundaries

Subscribe in the Presenter or its hook when changes must update the View. Read a value in the handler when only a click needs it. A Task that needs a snapshot can accept plain data or a reader. Keep React hooks outside the Task.

A component owns its local state for as long as its identity stays stable. Define components at module scope. Use a stable record key when rows move. Change the key only when switching records should discard the draft.

An effect owns the resource it starts, such as a subscription or a timer, and always releases it. Keep setup and cleanup together. An operation the user started is no such resource and follows the request rules below. When a room changes, disconnect the previous subscription before receiving messages from the next room. A change to a label alone should leave the connection intact.

### Requests the task adds or changes

- **MUST** — Give each request one initiator. When the interface lets requests overlap, the owner tracks the active operation and cancels obsolete work or ignores its result. Only the current operation may update shared state or report a failure to the UI.
- **MUST** — Preserve cancellation as a distinct outcome.
- **MUST NOT** — Let a stale result change a newer operation, including its loading or error state.
- **MUST NOT** — Cancel an operation the user started when its component unmounts or the user leaves the screen. That is a behavior of its own. Add it only when the task asks for it or a late result would write to an owner that outlives the component.

Ignoring a stale result satisfies these rules. Pass an abort signal only when the task asks for cancellation. A request behind one button needs at most a pending flag: while the button is disabled, no second start exists to guard against. For an existing OpenAPI operation, call its generated function from the Task or the owning hook.

- Read [Requests and errors](references/requests.md) when the task adds a request that can start again before the previous one ends, as in autocomplete or retry.
- Read [Assemble the application](references/bootstrap.md) when the task adds a service at startup, a provider or a listener that outlives one screen.
- Read [Screens and routing](references/screens.md) when the task adds a route or changes navigation between screens.

## Exceptions

A project that already names its component hooks differently keeps that convention. `usePresenter` is the one hook dedicated to a View, so every component's behavior sits at the same path.

## Examples and counterexamples

A component without state is one file. Nothing below needs `usePresenter.ts`, `types.ts`, `index.ts` or `logic/utils/`.

```tsx
// InboxPage/UnreadBadge.tsx
type UnreadBadgeProps = { unreadCount: number }

function formatUnreadCount(unreadCount: number) {
  return unreadCount > 99 ? '99+' : String(unreadCount)
}

export function UnreadBadge({ unreadCount }: UnreadBadgeProps) {
  if (unreadCount === 0) return null
  return <span className="unread-badge">{formatUnreadCount(unreadCount)}</span>
}
```

A component with a decision calls its Presenter once and still reads `label` from props.

```tsx
export function GenreChip(props: GenreChipProps) {
  const { isSelected, select } = usePresenter(props)
  return <button aria-pressed={isSelected} onClick={select}>{props.label}</button>
}
```

| Scenario | Example | Counterexample and consequence |
| --- | --- | --- |
| Select a genre | The Presenter handles the click and calls `selectGenre({ criteria, genre })`. The Task keeps the query and resets the page. The hook loads changed criteria. | Starting the same request in the handler and the effect sends it twice. |
| Show a count as a label | The View calls `formatUnreadCount` and renders the result. | A `usePresenter` without hooks that only renames props adds a file and hides which props the View uses. |

## Verification

If the task changes how a request starts, check that one action sends one request. If two requests can overlap, finish them in reverse order and check that the latest one keeps its data and loading state. If the task lets the user cancel a gesture or input, send the next event after the cancel and check that it changes nothing. A label or markup change needs no request test.
