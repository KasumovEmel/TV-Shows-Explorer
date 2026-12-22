# Choose the public entry point

A public entry lists the values and types that independent callers may import. A barrel is a file that only re-exports those names. Keep initialization, subscriptions and implicit writes out of barrels. Avoid `export *` because it can accidentally publish a new internal export.

## Which directories need index.ts?

| Directory | Entry | Public surface |
| --- | --- | --- |
| Component or screen with several files | `index.ts` | View and public types that callers need. A one-file component is its own entry. |
| Feature | `index.ts` | Named actions, reads, hooks and optional public UI |
| Flow | `index.ts` | Start operation or route registration. Keep steps and draft private. |
| Client module | No aggregate index | Import the particular public component, feature or flow. |
| Server module | Its contract entry | Public operations and required types |
| Library | `index.ts` | Consumer-facing capability, configuration or factory and contract types |
| `logic/`, `utils/`, `hooks/`, `tasks/` | No collective index | Inside the branch, import the specific operation file. |
| One split Task such as `tasks/loadBooks/` | `index.ts` | One operation and required types. Its entry may implement the operation. |

The distinction is the job of the file. A barrel re-exports. A split Task's entry can execute code when called. A component's internal files import siblings directly, avoiding a cycle through their own public entry.

## One component

```ts
// app/components/OrderCard/index.ts
export { OrderCard } from './OrderCard';
export type { OrderCardProps } from './OrderCard';
```

An independent screen imports `~/app/components/OrderCard`. It cannot reach into `usePresenter`, styles, internal types or `logic/utils`. If a parent and child need one formatter, place it with their common owner and use a relative import within the branch. Two pages under one owner import the owner's file itself, such as `app/logic/utils/formatCost.ts`. A file that only re-exports it adds a layer without a contract. Preserve an existing public name while migrating callers.

## Two modules

An order screen may import `~/modules/users/components/Avatar` when the users module publishes that component and the project permits this dependency. The order screen passes a display name and image URL. It never imports the users Store, the profile Presenter or a private Task.

Now the profile needs the order history. Follow imports all the way through re-exports. A cycle occurs if the order card imports a profile component that already imports the card. Extract the independent avatar, pass a navigation callback or move genuinely shared functionality to a common owner. A pair of imports in opposite directions between module folders alone does not demonstrate a file cycle.

Do not bypass a project's stricter module boundary. If all lateral imports are forbidden, expose a shared component at the common owner, or let the application compose the two sides. After a move, verify a working public import, the absence of private imports and lazy route loading.
