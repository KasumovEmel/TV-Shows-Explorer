# Errors, retries, and concurrent changes

Read when the task involves optimistic updates, pages that must arrive in order or writes that must follow a required order. Each section covers one of those cases. Skip the others.

## Update after the server accepts a write

The list can change during a request to add a card. A copy of the old list with one new card can erase a more recent change.

After success, let `changeFavorite` return an update for the latest snapshot. Exclude duplicate IDs. After removal, the server can return a full list. Apply that list only to the current version and session. If the write fails, keep the last accepted list. If the session changes, discard the old update.

## Optimistic page changes

In this example, the UI must show the new page number before the data arrives. On the last page, `goToNextPage` stops without a request. Otherwise, it calls `goToPage`.

1. Save the last page number that the server returned successfully. Give the transition a unique ID.
2. Show the requested page number. Wait for the data. Prevent a second request from an effect.
3. If the current operation succeeds, update the accepted page number and the data together.
4. If the current operation fails, restore the last accepted page number. Pass the error to the caller.
5. Never let an old error undo a newer success. Release local resources after every result.

Start on page 1. Request page 2 and then page 3 immediately. If page 3 arrives before the error for page 2, keep page 3. If both requests fail without a successful response, restore page 1.

## Add pages in order

Before each request, `loadPagesThrough` checks for cancellation. After the response, it checks again. It checks the page number before it adds the data.

If page 3 fails, keep pages 1 and 2. Start the retry at page 3. If a response has the wrong number, discard it. Leave the requested page incomplete.

## Preserve the required order

In this example, a user needs an active session to unsubscribe. Wait for the unsubscribe operation to finish. Then wait for the server to accept logout. Clear the local snapshot last. If the application only requires logout, omit the extra step. For immediate local sign-out, detach the session first and report failed revocation separately. Never let a late response reset a new login.

| Result | Observable behavior |
| --- | --- |
| The unsubscribe operation fails. | Logout does not start. The session stays active. |
| The user unsubscribes but logout fails. | Local data persists. The retry accounts for the completed step. |
| Both operations succeed. | Cleanup runs once. The Presenter can change screens. |

Client cancellation does not prove that the server canceled the write. If the result is unknown, use the status check or idempotency key that the contract defines. For a retry, use the same key. Do not retry an irreversible operation without a safe way to handle duplicates.
