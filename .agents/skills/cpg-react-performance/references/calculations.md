# Reduce repeated work in a render

Profile the slow interaction with a typical list and a large list. Locate the expensive calculation in the Presenter or selector. Keep the View focused on displaying the result.

## Index repeated lookups

If every row scans the same selection, build one membership index when the selection changes. For object lookup by ID, use a Map and decide how to handle duplicate IDs. A forward search returns the first match while repeated `set` calls keep the last.

```ts
// usePresenter.ts
const selected = useMemo(() => new Set(selectedIds), [selectedIds])
const rows = useMemo(() => items.map(item => ({
  id: item.id,
  label: item.label,
  isSelected: selected.has(item.id),
})), [items, selected])
```

This assumes immutable inputs. If a Store mutates the array in place, the memo can stay stale. Test replacing one ID while preserving the length, a missing ID and a change to a label. For a single lookup, include the cost of constructing the index in the comparison.

## Reduce work in a measured hot path

| Cost | Change to test | Boundary |
| --- | --- | --- |
| Comparing large sequences | Check lengths before comparing items. Stop at the first difference. | Equal lengths still require an item check. |
| Sorting to find the smallest or largest value | Track the best candidate in one pass. | Define the empty result and tie order. |
| Several passes that create intermediate lists | Combine compatible passes, or use `flatMap` when each input produces zero or more rows. | Preserve source order and the handling of zero and empty strings. |
| Recomputing a property or pattern per row | Read an invariant once. Reuse a constant regular expression or memoize one derived from the query. | A getter may change. Repeated `test` calls on a global or sticky expression share `lastIndex`. |
| Repeating a pure calculation for the same key | Reuse a selector or a bounded cache owned by the data source. | Include locale and other relevant inputs. Invalidate on data changes and release old entries. |

## Keep persistence outside render

If many components parse saved preferences on every render, let the adapter validate a versioned, minimal record and expose a shared snapshot. Update the snapshot after writes and external changes. Clear it on account changes. Check a missing key, an old format, a failed read and two consumers updating the same preference.
