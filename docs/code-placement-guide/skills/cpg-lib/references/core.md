# What the core owns

Read when the task writes a library core operation. The abort checks below belong to operations whose contract includes cancellation.

The core implements the technical operations the library promises. It can calculate, perform I/O, manage a connection or call an injected dependency. It runs with a fake provider and no UI, session Store or application configuration.

## Define the contract before adding folders

A map needs coordinates. Two forms need a postal address. The application supplies a device reader and a reverse geocoder at startup.

| Dependency | Contract the core expects |
| --- | --- |
| `locate({ signal })` | Returns `{ status: 'found', coordinates: { lat, lon } }`, `{ status: 'denied' }` or `{ status: 'unavailable' }` |
| `lookup({ coordinates, signal })` | Returns a normalized `{ city, street, house }` or `null` for no match. Rejects on network failure or invalid data. |

The core defines these shapes. Device and provider adapters implement them. Add a public operation only for a caller that needs it.

```js
function createLocation({ locate, lookup }) {
    async function getCurrentCoordinates({ signal }) {
        if (signal.aborted) return { status: 'aborted' };
        try {
            const position = await locate({ signal });
            return signal.aborted ? { status: 'aborted' } : position;
        } catch (error) {
            if (signal.aborted) return { status: 'aborted' };
            throw error;
        }
    }

    async function getCurrentAddress({ signal }) {
        const position = await getCurrentCoordinates({ signal });
        if (signal.aborted) return { status: 'aborted' };
        if (position.status !== 'found') return position;

        try {
            const address = await lookup({ coordinates: position.coordinates, signal });
            if (signal.aborted) return { status: 'aborted' };
            return address === null ? { status: 'missing' } : { status: 'found', address };
        } catch (error) {
            if (signal.aborted) return { status: 'aborted' };
            throw error;
        }
    }

    return { getCurrentCoordinates, getCurrentAddress };
}
```

The signal belongs to one request and reaches the transport. A canceled read never starts a lookup. A late success or failure never overwrites cancellation. Denial and an unavailable device skip the lookup. A missing address stays distinct from a failed lookup.

Whether the shop delivers to the address is a Task. Whether to fill the form, keep a manual edit or offer retry is the Presenter's choice. Both can change while the library stays the same.

## What state can live here?

| State | Owner and lifetime |
| --- | --- |
| Pending lookups or timers | The operation removes them on settlement or cancellation. |
| A connection and its subscribers | The service closes it when its owner disposes it or the last subscriber leaves. |
| A documented cache of normalized results | Scope entries to their inputs. Clear sensitive results when the session ends. |
| Selected address, draft or delivery eligibility | The screen, flow, Store or Task outside the library |
