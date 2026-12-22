# Supply dependencies at the application boundary

Read when the task adds a setting or an injected dependency to a library. A feature needs analytics. The host chooses the transport and reads the current identity. The library owns delivery and cleanup. The feature decides which interaction deserves an event.

## A factory for each instance

`open` creates a transport that implements `send` and `close`. The app supplies a reader for the current account. Calling it for each event avoids retaining the first account ID after a session change.

```js
function createAnalytics({ endpoint, open, readAccountId }) {
    if (!endpoint || typeof open !== 'function' || typeof readAccountId !== 'function') {
        throw new TypeError('Missing analytics dependency');
    }

    const transport = open(endpoint);
    let disposed = false;

    function track(name) {
        if (disposed) throw new Error('Analytics instance is closed');
        return transport.send({ name, accountId: readAccountId() });
    }

    function dispose() {
        if (disposed) return;
        disposed = true;
        transport.close();
    }

    return { track, dispose };
}
```

Expose `createAnalytics` through `src/lib/analytics/index.ts`. The transport owns delivery and keeps its internals private. A simple factory keeps this wiring in one file until another provider or consumer needs a separate adapter.

## Wire it once

```ts
// At the application entry, before mounting consumers
const analytics = createAnalytics({
    endpoint: config.analyticsEndpoint,
    open: openTransport,
    readAccountId: session.readAccountId,
});
```

If the session exposes an instance method, pass `() => session.readAccountId()`. The app provides the resulting API to Presenters.

- The endpoint is fixed per instance. Replace and dispose the old instance when the endpoint changes. Avoid reconfiguration behind active subscriptions.
- Capture the identity when the event occurs. A delayed batch must never relabel a previous account's event with the next account.
- If the project already uses a singleton, specify initial configuration, behavior before startup and a reset operation for tests. Keep each server request's state isolated.
- Make an optional disabled service explicit. Missing required configuration fails at startup. Document how callers observe transport errors and cancellation.