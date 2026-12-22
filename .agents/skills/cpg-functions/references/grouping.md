# Decide the boundary of a file

Read when the task splits or merges files of functions, or merges two hooks that differ in one policy.

## Keep related operations together

A popover stores the selected tab. The reader and writer depend on one key, one set of valid values, and one default. Both functions belong in `Filters/logic/utils/currentTab.ts`. The type `Tab` stays in the same file until another file imports it.

```ts
export type Tab = 'all' | 'saved'

const key = 'filters.tab'

export function getCurrentTab(): Tab {
  const value = sessionStorage.getItem(key)
  return value === 'saved' ? 'saved' : 'all'
}

export function setCurrentTab(tab: Tab) {
  sessionStorage.setItem(key, tab)
}
```

If the project has a shared storage adapter, use it for reads and writes. Keep the key and the value checks with the filters. A change to time units affects `formatDuration`. Keep it separate from tab storage.

## Share behavior that differs in one policy

A Team page and a Guests page both collect invited emails. Each keeps the same list, the same add and clear actions and the same counter. Team accepts only company addresses. Guests accepts any valid address. One requirement, such as a limit of fifty invites, would change both.

```ts
// app/logic/hooks/useInviteList.ts
export function useInviteList(canInvite: (email: string) => boolean) {
  const [emails, setEmails] = useState<string[]>([])

  function invite(email: string) {
    if (canInvite(email)) setEmails(current => [...current, email])
  }

  return { emails, invite, clear: () => setEmails([]) }
}
```

Team calls `useInviteList(isCompanyEmail)` and Guests calls `useInviteList(isValidEmail)`. Each page keeps its own policy function, labels and layout. If Guests later needs approval steps and its own request, more than the policy differs. Give it its own hook again.

## Combine small files for one operation

`buildQuery.ts` trims spaces. `isQueryEmpty.ts` checks the length. Only `normalizeQuery.ts` calls them, once each. Both steps must treat spaces the same way. Move both steps into `normalizeQuery.ts` and expose one operation.

## Split one Task

A new filter changes the request parameters. A change to the author model affects the response index. Only `loadBooks` needs both steps. Replace `Library/logic/tasks/loadBooks.ts` with this directory.

```text
Library/logic/tasks/loadBooks/
├── index.ts
├── buildRequestParams.ts
├── normalizeBooks.ts
└── types.ts
```

In `index.ts`, `loadBooks` prepares the request, waits for the response, and returns normalized data. Here `types.ts` holds types that both step files import.

- Export names from adjacent files only for direct internal imports.
- Expose only `loadBooks` and the required types to external consumers.
- If the runtime requires file extensions, update the import path or keep a compatible entry point. Keep one implementation.

If another Task needs the same index under the same conditions, move the step to their common owner. Do not expose the private file of the first Task.

## Similar operations with different responsibilities

| Operations | Location | Boundary |
| --- | --- | --- |
| Find the next period and select it in a form | A pure `findNextItem` and a handler in `usePresenter.ts` | The search returns `undefined` for an unknown period and leaves the array unchanged. |
| Show a button and permit the action | The Presenter controls visibility. The Task checks the rule. The server checks authorization. | The restriction still applies to direct calls without a button. |
| Convert one provider field in two client methods | One converter beside the adapter | The list and the detail view convert identical data the same way. |

Before you split `utils.ts`, list each name, its consumers, the shared rule, and its dependencies. Move each operation to its owner. Update imports. Check for cycles. After you check all consumers, remove the old entry point.
