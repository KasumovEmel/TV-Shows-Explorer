# Choose the owner of state

For each value, list its readers and writers. Identify the events that require a new snapshot or reset the value. The input text, results, and error can have different owners.

1. If reliable data already determines a value, calculate it. A full list gives the total count. A single page can lack that information.
2. If state disappears with a component, keep it in the Presenter or its hook. Input drafts and focus usually stay local.
3. If two children need the same snapshot, move state to their common parent. Pass data through props. Send changes through handlers. Two calls to a hook with local state create two independent snapshots.
4. If independent consumers share mutable state that must survive unmounts, find an existing Store. If none exists, create `store.ts` under the data owner. Define read, write, subscribe, and reset operations.

An Entity type alone needs only a type file. A selector calculates a value without writes or requests. A Presenter subscribes to what it displays. A Task can read the Store through a plain method when it runs. For writes to several Stores, the Task controls the sequence.

Keep one source for a mutable array. Do not copy it into both React state and a Store.

## Two screens share one list

The screen shell keeps the favorites list. It passes the list and actions to both screens. Before the full list arrives, the UI can show a count from a separate request. After the list arrives, the UI ignores late counts.

On a user change, clear the snapshot, errors, and pending state. An old session response cannot restore the cards.

If the UI removes a row after the server accepts the change, let the hook control the row state. The hook calls `animateRemoval({ button, update })`. The utility finishes the animation and calls the callback.

## A stack of notifications

Choose the display order. A queue shows the oldest item first. A stack shows the newest item first. Each occurrence needs a unique `id`, even for identical text. Close each item by ID.

### Example contract for one provider

- A arrives before B. A close action for B reveals A. A second close action for B leaves A visible.
- For two consecutive identical warnings without an object, compare the kind and key. If both match, the second warning replaces the top item. The replacement gets a new ID. The old timer cannot close it.
- Notifications for specific objects stay separate.
- Only an explicit policy lets the timer of the current card clear the entire stack.

If the provider can meet this contract alone, keep the state in its Presenter. Expose the action that shows a notification. Keep the storage private.

## Trace one catalog page

| Value | Owner | Reason |
| --- | --- | --- |
| Is the filter panel open? | `CatalogPage/usePresenter.ts` | Closing the page may discard it. |
| Current search suggestions and error | `CatalogPage/logic/hooks/useSuggestions.ts` | One input owns the request. Clearing input cancels work and clears results. |
| Selected row for the grid and preview | Their common Presenter | The children read the same selection and report a change through a callback. |
| Shareable page number and filters | Router | A copied URL and Back should restore them. Parse from the URL on navigation. |
| Server pages | Existing query cache keyed by account, filters and page | The cache already handles freshness and request sharing. |
| Product IDs selected for comparison across routes | Comparison owner, for example `features/compare/store.ts` | Independent screens edit one selection even after the first page closes. |

### Lift before adding a Store

```tsx
// In the common parent's Presenter
const [selectedId, select] = useState<string | null>(null);
return { selectedId, select };

// In the parent View, after calling usePresenter()
<Grid selectedId={selectedId} onSelect={select} />
<Preview selectedId={selectedId} />
```

If both children instead call a hook containing its own `useState`, choosing a row in the grid leaves the preview unchanged. Call it once in the parent. A hook backed by the same external Store can share data because the Store owns the snapshot.

### Avoid mirroring the server cache

With TanStack Query or RTK Query, keep the fetched products in the cache. Read current product details by the selected IDs. After a successful rename, update or invalidate the relevant cache entry. A refetch should update the preview without synchronizing a second array. Remove or mark missing IDs according to the product rule.

An editable draft has a separate purpose. Initialize it when editing starts, keep unsaved changes during background refresh and define how to handle a version conflict. Discard the draft on cancel. Never replace typed text on every cache update.

## Choose the lifetime independently of the folder

- A page Store can belong to a complex editor with independent panels. Create one instance per editor. Closing tab A must leave tab B intact.
- A flow can keep a draft in `flows/registration/store.ts`. Preserve it on Back and failed submission. Reset on completion or cancellation. A fresh attempt starts empty.
- A session can own preferences used across routes. Reset them when the account changes. A module folder alone creates no shared lifetime.

If one provider can supply the state for the whole interval, keep it there. A module-level singleton can leak across editor instances or server requests. Create an instance per actual owner. Surviving a browser reload requires a separate persistence decision.
