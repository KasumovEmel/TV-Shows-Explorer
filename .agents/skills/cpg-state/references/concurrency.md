# Coordinate shared writes

Read when the task involves writes to shared data from several screens, or a reset across several Stores. Tokens and session checks solve those cases. A write with one initiator and one screen needs neither.

## Two buttons, one operation

The feature owns the write across route changes. Pass its session signal to the transport. Closing the first card removes its subscription without canceling a write that still matters to another screen.

The Task below uses the private Store from the favorites example. Bind the Store, generated API operation and current session signal inside the feature. Outside callers only supply the movie ID.

```js
function createAddFavorite({ store, save, getSignal }) {
    return async function addFavorite(id) {
        const signal = getSignal();
        signal.throwIfAborted();
        const token = store.begin(id);
        if (token === null) return 'skipped';

        try {
            await save({ id, signal });
            signal.throwIfAborted();
        } catch (error) {
            if (!store.finish(id, token, false)) return 'stale';
            throw error;
        }

        return store.finish(id, token, true) ? 'added' : 'stale';
    };
}
```

Only `added` warrants success feedback. Ignore stale results and duplicate clicks. Handle a current failure in the caller. Suppress cancellation notices. When the result of a network write is uncertain, reconcile with the server before retrying unless the operation is idempotent.

| Sequence | Required result |
| --- | --- |
| Two cards add A before the first response | One request. Both cards show pending. |
| Add A and B, finish B first | Both IDs survive. Each completion updates the current set. |
| Reject A | A stays absent. Its flag clears and the caller receives the error. |
| Reset, start A again, then finish the old A | The old token cannot add A or clear the new pending flag. |
| Unmount the initiating card | The other card receives the confirmed update. |

A shared pending flag belongs with shared work. A private autocomplete request, error and retry belong to its hook. If several screens must show the same synchronization failure, expose it from the shared owner and clear it on success or reset.

## One Task coordinates several Stores

Suppose logout must immediately remove local access even when remote revocation fails. The application session owns this policy. Its Task captures the old session handle, invalidates the session, cancels work and calls public reset operations. The Stores never import one another.

```js
async function logout({ session, favorites, cart, accountCache, revoke }) {
    const previous = session.detach();
    if (!previous) return;
    previous.controller.abort();
    favorites.resetFavorites();
    cart.resetCart();
    accountCache.removeAccount(previous.accountId);
    await revoke(previous.handle);
}
```

Here `detach` synchronously marks the previous session inactive. The example assumes synchronous, nonthrowing local resets and a revocation call bound to the old handle. Require each async consumer to check its session before publishing. If observers must never see intermediate state, batch the local changes or use a single session snapshot.

Local data stays cleared when revocation fails. A late logout response must never reset a newer account. Report the remote failure separately from the local reset.
