# A private Store for favorites

Read when the task creates a Store or adds a reader or writer to one. Pending tokens matter only when two screens can submit the same write.

Search and movie details both add favorites. The header shows the count, and an export button reads the latest IDs only when clicked. Assume the list is complete, the feature survives navigation and no query cache owns it.

```text
features/favorites/
├── index.ts
├── store.ts
└── logic/
    ├── hooks/useFavorite.ts
    └── tasks/addFavorite.ts
```

The example shows the add path. A feature instance owns its Store and operations. The snippets use plain JavaScript for the data layer so the same logic works outside React.

## Store the facts once

```js
function createFavorites() {
    const listeners = new Set();
    let ids = new Set();
    let pending = new Map();

    function notify() {
        for (const listener of listeners) listener();
    }

    return {
        subscribe(listener) {
            listeners.add(listener);
            return () => listeners.delete(listener);
        },
        readIds: () => [...ids],
        count: () => ids.size,
        has: id => ids.has(id),
        isPending: id => pending.has(id),
        begin(id) {
            if (ids.has(id) || pending.has(id)) return null;
            const token = Symbol();
            pending.set(id, token);
            notify();
            return token;
        },
        finish(id, token, accepted) {
            if (!pending.has(id) || pending.get(id) !== token) return false;
            pending.delete(id);
            if (accepted) ids.add(id);
            notify();
            return true;
        },
        reset() {
            ids = new Set();
            pending = new Map();
            notify();
        },
    };
}
```

The Store owns membership and pending tokens. Consumers never mutate either collection. The count and membership are derived on read. A reset invalidates all old tokens, including requests for the same movie under a different account.

## Subscribe for rendering

Assume `store` is the current feature instance. Bind it once for this client. The card's Presenter calls `useFavorite(movieId)`. The View receives the result and a click handler.

```ts
import { useSyncExternalStore } from 'react';

export function useFavorite(movieId: string) {
    const isFavorite = useSyncExternalStore(store.subscribe, () => store.has(movieId));
    const isPending = useSyncExternalStore(store.subscribe, () => store.isPending(movieId));
    return { isFavorite, isPending };
}

export function useFavoritesCount() {
    return useSyncExternalStore(store.subscribe, store.count);
}
```

A selector maps a snapshot to a value without side effects. For example, `selectIsEmpty = ids => ids.length === 0`. Keep small selectors beside their data. Give a complex reused selector a file under the same owner. Neither selector writes, starts a request or runs another action.

The snapshots above are primitives. Avoid passing `readIds` as a React snapshot getter because it returns a fresh array every time. For a list subscription, publish a stable immutable snapshot until membership changes.

## Read once for an event

```ts
function handleExport() {
    exportMovies(readFavoriteIds());
}
```

Expose `readFavoriteIds` as a read-only operation backed by `store.readIds`. No subscription is necessary for an always-enabled export button. Change A to B, then click. The export should contain B. If the button displays a count, subscribe to the count as well. If the user confirmed a particular preview, export that confirmed snapshot.

## Choose a write path

A Presenter can call `openSidebar()` directly when a shared layout only needs to set a UI flag. A hook can call `closeSidebar()` on a matching UI event. Both use the layout owner's public actions.

Adding a favorite requires server acceptance. The Presenter calls the public Task `addFavorite`. Keep `begin`, `finish` and the Store instance private. Expose only operations that have callers.

```ts
// features/favorites/index.ts
export { useFavorite, useFavoritesCount } from './logic/hooks/useFavorite';
export { addFavorite } from './logic/tasks/addFavorite';
export { readFavoriteIds, resetFavorites } from './store';
```

A page imports from `~/features/favorites`. The session owner calls `resetFavorites` on account change. If the screen alone needs a local error message, leave it in its Presenter. Both cards read the pending state because either could submit the same change.
