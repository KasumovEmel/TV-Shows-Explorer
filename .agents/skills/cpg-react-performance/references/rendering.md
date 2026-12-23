# Keep the right state and update the right subtree

## Fix state identity first

- Define components at module scope. Defining a row component inside a list creates a new component type on each render. A focused input in that row can lose its draft.
- Use a stable item ID as the key when items move. Change the key deliberately when switching records must reset the entire editor. Test a reorder separately from opening another record.
- Derive the filtered list, count and flags from the current inputs during render. An effect that copies the result to state commits the old result first and schedules another update.
- For costly initial state, pass a pure initializer such as `useState(() => createDraft(order))`. It must be safe to run twice in development. Later changes to `order` need an explicit preservation or reset policy.
- Store a timer handle or the latest pointer sample in a ref if changing it requires no visual update. Read and write it in handlers or effects. Keep visible values in state.

If the next value depends on the previous one, use an updater. In this Presenter the callback captures no changing selection.

```ts
const [ids, setIds] = useState<string[]>([])
const toggle = useCallback((id: string) => {
  setIds(previous => previous.includes(id)
    ? previous.filter(item => item !== id)
    : [...previous, id])
}, [])
```

Toggle A and B in the same turn. Both must remain selected. Toggle A twice. Both IDs are selected again, now in the order B, A. If the View needs the original row order, render from the source list and check membership by ID. Keep the updater pure.

## Check what defeats memoization

1. Keep input state close to its field. If a slow child can skip unrelated changes, give it only the props it uses. A row can take `isSelected` and its own ID. Passing the whole selection makes every row observe every change.
2. If profiling warrants `memo`, check every prop. Reuse an immutable module constant for an empty default array. Move truly static JSX out of the component. Keep translated text and theme-dependent values reactive.
3. Use `useMemo` for an expensive pure calculation with reusable inputs. Calculate a cheap Boolean directly. Use `useCallback` when function identity matters to the consumer. Include all captured reactive values. A custom comparison that ignores a changed callback can preserve old behavior.
4. An update from the child's own state, context or subscription still reaches it. Trace those inputs before adding another wrapper.

For an empty result, use `count > 0 ? <Badge count={count} /> : null`. A numeric left operand in `count && <Badge />` can display a stray zero.

For a large family of inline SVG components, check how much of the bundle comes from path data. Test lower coordinate precision at the smallest and largest supported sizes. If the entire icon moves as one unit, compare animating an existing wrapper with animating the SVG itself. Verify the result in the target browsers before adding markup.

## Keep typing responsive

Update the controlled input immediately. If rendering results is expensive, let the results use a deferred query. The memoized results component must receive stable remaining props and perform the costly rendering inside its own subtree.

```ts
// usePresenter.ts
const [query, setQuery] = useState('')
const resultsQuery = useDeferredValue(query)
const isStale = query !== resultsQuery
return { query, setQuery, resultsQuery, isStale }
```

Bind the field to `query` and pass `resultsQuery` to the slow list. [useDeferredValue](https://react.dev/reference/react/useDeferredValue) can leave old results visible while typing. It does not reduce the number of requests. Check that the input always shows the newest text and the list catches up after rapid edits.

When the Presenter controls a non-urgent update such as selecting a heavy tab, wrap the state change in `startTransition`. Use `useTransition` if the View needs `isPending`. Keep input edits urgent. After an `await`, wrap any further transition updates in another `startTransition`. Keep operation identity, failures and cancellation in the request owner.

For frequently hidden panels that must keep local state, consider [Activity](https://react.dev/reference/react/Activity) on React 19.2+. Hiding the panel cleans up effects and keeps its state. Showing it starts effects again. Test the draft, focus and subscription count. Unmount when the state must be discarded.
