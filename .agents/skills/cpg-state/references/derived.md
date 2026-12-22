# Derive one UI state from reliable facts

A results panel receives a request status and the complete unfiltered list. The user can filter it locally. The product shows different messages for “no results” and “no matches for this filter”. During a new search, the panel clears the previous result. A failed next page preserves the confirmed rows.

## Choose where the calculation belongs

| Question | Owner | Example |
| --- | --- | --- |
| Can a single comparison explain it? | Local expression | `const isDisabled = isSubmitting || isLoading` |
| Does this depend on screen-specific choices? | Presenter | Allow retry for the current failed search or the missing page. |
| Is the display rule independently meaningful? | Named pure function. It moves to `logic/utils/` with a second caller. | Classify a search result for display. |
| Is the value derived entirely from a Store snapshot? | Pure selector under the data owner | Count the IDs in a complete favorites set. |
| Does this decide what the product allows? | Task | Check if a destination qualifies for delivery. |

Keep each fact at its source. A cache entry, the draft query and the applied query may have different owners. Derive a display phase on demand. Several conditions alone do not justify another file.

## Example for getResultsPhase

The hook exposes a single status for the current search. A normalized snapshot always has a rows array. Only a successful result can be empty. The Presenter supplies the visible count after filtering.

```js
function getResultsPhase(snapshot, visibleCount) {
    if (snapshot.status === 'idle') return 'idle';
    if (snapshot.status === 'loading') return 'loading';
    if (snapshot.status === 'failed') return 'failed';
    if (snapshot.status !== 'success') throw new Error('Unknown search status');
    if (snapshot.rows.length === 0) return 'empty';
    return visibleCount === 0 ? 'filtered' : 'ready';
}
```

In TypeScript, declare the minimal input type beside the function. The function only requires `status` and `rows`. A read-only input keeps this utility independent of the hook and the Store. Reject unexpected statuses at the adapter boundary.

| Snapshot | Visible rows | Expected phase |
| --- | --- | --- |
| No request yet | 0 | `idle` |
| Waiting for the first page | 0 | `loading` |
| First page failed | 0 | `failed` |
| Successful response with no rows | 0 | `empty` |
| Two rows, both hidden by filters | 0 | `filtered` |
| Two rows, one visible | 1 | `ready` |

If a later page fails, leave `status` at `success` for the retained rows and set a separate `nextPageFailed` flag. Keep the retry visible. Ignore obsolete requests before computing the phase. If the server only returns one page, use the authoritative total or the server's own filter metadata before claiming that the whole list is empty.

## Counterexample

The API returns `canPurchase` and the user has selected a seat. The Presenter may combine those facts to enable the button. The purchase Task and server still enforce the applicable restrictions. A disabled button alone offers no guarantee for a keyboard shortcut or another caller.
