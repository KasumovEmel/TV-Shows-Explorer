# Assemble the application and own long-lived listeners

Read when the task adds a service at startup, a provider or a listener that outlives one screen.

The composition root is where the app constructs services and connects them to consumers. Start with the existing entry point. Add a directory only when there is code for it.

| Responsibility | Example location | Lifetime |
| --- | --- | --- |
| Read configuration, create clients and mount React | `src/index.tsx` | One app instance |
| Compose providers around the router and layout | `app/App.tsx` | One provider tree |
| Map URLs, guard entry and choose fallback routes | `app/pages/Pages.tsx` | Router |
| Arrange a header and the current content | `app/Layout/` | Shared shell |
| Subscribe to account events | `app/logic/hooks/useAccountEvents.ts` | Active session |
| Render suggestions or retry an input | The owning screen's Presenter | Mounted screen |

For example, the entry point calls `createServices({ endpoint, openStream })` and passes the result to `App`. Calling it from each render would create independent clients. In a server-rendered environment scope user-specific instances to the request.

## A single subscription across routes

Suppose a price event must update a quote even when checkout is not the active screen. A route change must keep the same session connection. Mount a session listener once inside the provider that supplies the session. A screen-only event can stay on that screen.

```tsx
function App({ services }: AppProps) {
    return (
        <SessionProvider>
            <AccountListener stream={services.stream} />
            <Router>
                <Layout><Pages /></Layout>
            </Router>
        </SessionProvider>
    );
}
```

The listener View calls its own Presenter and returns `null`. A headless hook in an existing shell Presenter also works. The Presenter obtains the current session and passes it to the subscription hook. The stream adapter validates incoming messages. A Task applies the business rule. The session snapshot is stable until a session change.

```ts
export function useAccountEvents({ stream, session }: ListenerInputs) {
    useEffect(() => {
        if (!session) return;
        let active = true;
        const stop = stream.subscribe(session.id, event => {
            if (!active || event.kind !== 'quoteChanged') return;
            applyQuoteChange({ event, sessionId: session.id });
        });
        return () => {
            active = false;
            stop();
        };
    }, [stream, session]);
}
```

Here `applyQuoteChange` is synchronous. It checks the current session and quote revision before updating the Store. For asynchronous work, invalidate old operations and recheck both values after waiting. A shared stream may keep a connection until its last subscriber leaves.

## Verify the lifetime

For a listener the task adds, mount, clean up and mount again. Count one active subscription. If the listener depends on the session, deliver an old callback after an account switch and check that the new account stays unchanged.
