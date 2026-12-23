# Load data and components for an interaction

## Find the actual dependencies

List the data needed by each visible section. Check cheap local conditions before starting work. Start a request only on a path that needs it. A collapsed optional panel can wait until the user opens it.

Suppose a profile supplies the team ID and the page also needs preferences. Start the profile and preferences together. As soon as the profile resolves, load the team even if preferences are still pending. The example assumes both results are required and the owner supplies the same cancellation signal.

```ts
// logic/tasks/loadDashboard.ts
async function loadTeamForProfile(signal: AbortSignal) {
  const profile = await loadProfile(signal)
  return await loadTeam({ teamId: profile.teamId, signal })
}

export async function loadDashboard(signal: AbortSignal) {
  const [team, preferences] = await Promise.all([
    loadTeamForProfile(signal),
    loadPreferences(signal),
  ])
  return { team, preferences }
}
```

`Promise.all` propagates a failure while other work may still run. The owner cancels obsolete work and ignores late results. If sections can succeed independently, give each its own loading and error state. Keep writes in order when one step depends on the previous result.

Hold preferences pending. Resolve the profile. The team request must start. Reject the profile in a separate run and check that no team request started. Cancel and finish the other request late.

## Share a read across components

When two panels need the same data, reuse the existing request owner or client cache. With SWR or another query library, check its key and deduplication behavior before writing a second cache. Keep one initiator for the read.

- Include every input that changes the response, such as the account, filters and page. Two equivalent consumers should share a pending read. Separate different accounts.
- Give the owner control over refresh, invalidation and cancellation. Removing one observer must leave the other observer's request intact. Clear data on session change.
- A second write can carry a different user intent even with an identical payload. Apply the operation's repeat-action policy.

## Isolate a slow React subtree

Declare [lazy](https://react.dev/reference/react/lazy) components once at module scope. Put `Suspense` around the smallest part that can wait independently. Keep the controls usable if the chart takes time to load.

```tsx
// Report/Report.tsx
const Chart = lazy(() => import('./Chart'))

export function Report() {
  const { isChartVisible, toggleChart } = usePresenter()
  return (
    <>
      <ReportControls onToggle={toggleChart} />
      {isChartVisible ? (
        <Suspense fallback={<ChartSkeleton />}>
          <Chart />
        </Suspense>
      ) : null}
    </>
  )
}
```

Here `./Chart` has a default export. For several variants use an explicit map of known loaders. Keep public package subpaths and project entry points intact. If a broad re-export brings in unrelated modules, inspect the built output before narrowing the public import.

Verify that an unrelated update preserves the mounted chart. Check a slow load and a rejected import. An error boundary handles the rejection. A rejected loader can stay cached, so verify recovery. A fetch started in an effect needs its own request state.
