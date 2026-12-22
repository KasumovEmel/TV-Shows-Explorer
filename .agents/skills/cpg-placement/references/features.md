# Features own a capability shared by independent callers

Ask which rule must stay true when one caller closes while another continues working. A feature gives that rule, its operations and any shared data a single owner. It can expose actions without rendering anything.

## Watch a favorite button grow

| Requirement | Where the code belongs | Why |
| --- | --- | --- |
| The catalog lets users bookmark movies for this visit. | `CatalogPage/logic/tasks/addFavorite.ts` and local state | Closing the catalog ends the behavior. A hundred cards in one list still have one owner. |
| Details needs the same star icon and click behavior supplied through props. | `app/components/FavoriteButton/` if the app is the closest common owner | Both pages can pass `isSelected` and `onClick`. Rendering the same control creates no shared policy. |
| A common parent already holds the list, handles updates and resets it on logout. | Keep that owner. Expose a read and a named action. | Moving a working owner into a new folder would only change paths. |
| Independent screens update one list, duplicate writes race, and the header must stay current after either screen closes. | Consider `features/favorites/` when no existing owner coordinates this work. | One capability now has a lifetime and update policy of its own. |

Two independent callers can start or continue the action without each other. A re-export, two layouts of one page and repeated component instances do not establish independent ownership.

## Decide which files move

Suppose both pages now maintain their own pending IDs and request handlers. The header reads a third copy. A user clicks the star in the catalog, opens details and clicks again before the first request finishes.

| Current code | Proposed home | Boundary |
| --- | --- | --- |
| Duplicate writes in two Presenters | `features/favorites/logic/tasks/addFavorite.ts` | Apply the same rule to every caller. Confirm the write once. |
| Separate copies of IDs and pending flags | Private `features/favorites/store.ts` | Track one pending write per movie and clear session data on logout. Reuse an existing cache if it owns this state. |
| Both cards subscribe to membership | `features/favorites/logic/hooks/useFavorite.ts` | Return the selected and pending flags for one movie. Keep the Store private. |
| Header renders a count | Expose a count from the feature. Leave the header in `app/components/Header/`. | Derive the number from a complete list. A paginated subset cannot supply the total. |
| Favorites page has its own URL, sorting and empty state | Keep `app/pages/FavoritesPage/` | The screen decides how to present the list. The feature still works if this route disappears. |

A possible result when the feature owns its data and the two pages share a connected control:

```text
features/favorites/
├── index.ts
├── store.ts
├── components/FavoriteButton/
└── logic/
    ├── hooks/useFavorite.ts
    └── tasks/addFavorite.ts
```

Move the button here only if it binds to favorites operations. A plain star that renders props can stay with the shared UI. Create each folder with its first real file.

## Publish the operations consumers need

```ts
// features/favorites/index.ts
export { FavoriteButton } from './components/FavoriteButton';
export { useFavorite, useFavoritesCount } from './logic/hooks/useFavorite';
export { addFavorite } from './logic/tasks/addFavorite';
export { resetFavorites } from './store';
```

The header imports `useFavoritesCount` from `~/features/favorites`. A page with a custom control can use `useFavorite` and `addFavorite`. The session owner calls `resetFavorites`. Remove exports with no callers. Inside the feature, import the specific local file directly. External consumers never import the Store instance, an internal hook file or a page Presenter.

The caller chooses placement on the screen, navigation and messages. The feature must work without importing the catalog, details page or header. When the same behavior is confined to an established module, place it under that module's `features/` only if the independent callers still justify it.

## When a smaller owner is enough

- Two screens use the same price formatter. Put the utility at the closest common owner.
- Two actions enforce the same discount rule. Share a Task. The reference count alone cannot justify a feature.
- A notification provider already owns a queue and expiry. Extend its public actions in place.
- An SDK needs a replaceable wrapper. Put the adapter in the relevant library. The caller retains its product rules.

## Check the boundary after a move

1. Start a write on one screen. Open the other. It sees the pending state and cannot submit the same write again.
2. Close the first screen. The header and remaining screen receive the confirmed result. A failure clears the pending flag and preserves confirmed data.
3. Change accounts before completion. A late response cannot restore the first user's list.
4. Remove the favorites page. Catalog and details still work. If only one caller remains, reconsider local ownership after checking background work, public imports and resets.
