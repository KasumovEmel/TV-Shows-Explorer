# Design the interface from the View inward

Take a results list with retry and filtering. A user can see a loading indicator, a failure, an empty catalog, a filter with no matches or a list. A failed next page leaves existing rows visible. A new search clears the previous result.

## View and Presenter

Start by listing what the View renders and the events it connects. The View passes the relevant props to its own Presenter. Only the View imports that Presenter. A child needing the same behavior can receive a handler or use a shared hook.

```tsx
export function Results(props: ResultsProps) {
    const { rows, phase, canRetry, retry } = usePresenter(props);

    return (
        <section>
            {phase === 'loading' && <Spinner />}
            {phase === 'failed' && <ErrorPanel />}
            {phase === 'empty' && <EmptyCatalog />}
            {phase === 'filtered' && <NoMatches />}
            {rows.map(row => <Row key={row.id} {...row} />)}
            {canRetry && <button onClick={retry}>Retry</button>}
        </section>
    );
}
```

Here `phase` is a prepared display value. Each row already contains exactly the props for `Row`. The View can render a branch, map rows and bind events. Put translation of API statuses, counts, permissions and filter rules in the appropriate owner before rendering. Keep simple presentational checks such as `icon && <Icon />` inline. A component receiving prepared props may need no Presenter.

## Presenter and internal hook

Assume `useResults` owns the current request and returns a snapshot, a retry action and a refresh action used by another consumer. The snapshot includes the last successful rows and distinguishes first load from a failed next page. Filtering here only changes the display of a complete local list.

```ts
export function usePresenter({ query, filter }: ResultsProps) {
    const { snapshot, retry } = useResults(query);
    const rows = filterRows(snapshot.rows, filter);
    const phase = getResultsPhase(snapshot, rows.length);
    const canRetry = phase === 'failed' || snapshot.nextPageFailed;

    return { rows, phase, canRetry, retry };
}
```

No consumer of `usePresenter` needs `refresh`, the raw snapshot, a setter, the abort controller or a timeout handle. Avoid `return { ...useResults(query) }`. Adding a field to the internal hook must leave the View contract unchanged.

| Decision | Owner |
| --- | --- |
| Should the screen offer a retry? | Presenter reads the outcome and exposes `canRetry`. |
| Which parameters should retry use? | Request hook keeps the current query and failed page. |
| Should a movie be available for this account? | Task enforces the rule for every caller. The server independently checks access. |
| Should the retry link be a button or an icon button? | View chooses markup and accessibility attributes. |

The hook accepts explicit inputs and exposes actions that preserve its invariants. Use `clearQuery()` when clearing must also abort a request. Passing a raw setter would let a caller bypass cleanup. Expose a DOM ref only when the View needs to attach it. Keep mutable coordination refs private.

## Check the contract

Pick the cases the task touches.

- A new request. The View must not show an empty result before a successful response.
- Paging. A failed later page keeps existing rows and retry targets that page once.
- Overlapping queries. A late failure of A cannot enable B's retry button.
- Remove the last consumer of a field. Remove that field from the Presenter and check its callers. Keep the hook's field if a different Presenter still needs it.
- Replace a fixed Home link with a destination chosen after a save. Move the destination decision to the Presenter. Leave the click binding in the View.
