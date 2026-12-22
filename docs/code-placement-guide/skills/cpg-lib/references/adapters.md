# Provider and consumer adapters

Read when the task adds a provider adapter or a React binding to a library. An adapter translates between two concrete contracts. Name both sides before creating one. When the two sides already agree, expose the operation directly.

| Kind | What changes independently? | What stays stable? |
| --- | --- | --- |
| Provider adapter | A device API, SDK, transport or external payload | The types and operations the core expects |
| Consumer adapter | A framework lifecycle or a reusable representation | The technical operation available to other callers |

## Translate a provider once

One geocoder returns `{ locality, road, house_number }` and another returns `{ cityName, streetName, building }`. Both implement the core's `lookup({ coordinates, signal })`. They return `null` for no match, require city and street strings and allow a missing house number.

```js
function normalizeAddress({ city, street, house }) {
    if (typeof city !== 'string' || typeof street !== 'string' ||
        (house != null && typeof house !== 'string')) {
        throw new TypeError('Invalid address');
    }
    return { city, street, house: house ?? null };
}

function createRoadLookup(client) {
    return async function lookup({ coordinates, signal }) {
        const raw = await client.reverse({ ...coordinates, signal });
        if (raw === null) return null;
        return normalizeAddress({ city: raw.locality, street: raw.road, house: raw.house_number });
    };
}

function createStreetLookup(client) {
    return async function lookup({ coordinates, signal }) {
        const raw = await client.find({ point: coordinates, signal });
        if (raw === null) return null;
        return normalizeAddress({ city: raw.cityName, street: raw.streetName, house: raw.building });
    };
}
```

Keep the shared validation next to these providers. A rename from `road` to `street_label` changes the first adapter and its fixture. Malformed data stays a failure. Only a successful empty response returns `null`. Map device errors the same way: permission denial to `denied`, a missing device API to `unavailable`. Export a provider factory only when the host constructs the adapter.

## Adapt an operation to React

A Task or a Presenter action can call `getCurrentAddress({ signal })` directly. When several consumers need the same React behavior, a hook such as `useCurrentAddress` provides `getCurrentAddress`, `isLoading` and `error`. It tracks the current request and reports denial, an unavailable device and a missing result distinctly. Each form chooses its field names, messages and whether to replace typed input. With one consumer, start in its `logic/hooks/`.

## Read once or subscribe

For a width check on click, call `getCurrentWidth()`. For layout alone, use CSS. When behavior depends on live browser width, separate the browser subscription from its React binding.

```ts
// core/width.ts
export const getCurrentWidth = () => window.innerWidth;

export function subscribeWidth(notify: () => void) {
    window.addEventListener('resize', notify);
    return () => window.removeEventListener('resize', notify);
}

// adapters/react/useWidth.ts
export const useWidth = () => useSyncExternalStore(subscribeWidth, getCurrentWidth);
```

The subscriber returns its cleanup. A panel that switches at 1201 px computes `width >= 1201` in its Presenter.

For a server-sent event stream, the provider adapter validates incoming JSON, the core owns the stream lifetime and exposes a subscription, and the React binding attaches and detaches the listener. Bind an account-wide stream to the session: on logout close the old `EventSource`, cancel pending reconnects and ignore late events.
