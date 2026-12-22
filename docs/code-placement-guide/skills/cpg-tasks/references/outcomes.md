# Choose the result the caller needs

Read when the task involves a Task whose callers act differently on expected outcomes, or one that must report cancellation. A Task with one success result returns a plain value.

Ask which decisions follow the call. Keep the existing contract unless its consumers need a change. Avoid making a caller infer success from a Store mutation, an empty array or the absence of a notification.

| Consumer needs | Result | Example |
| --- | --- | --- |
| A synchronous value | `T` | `selectGenre` returns updated criteria. |
| Data after a read | `Promise<T>` | `loadShippingCountries` returns the eligible list and rejects on transport failure. |
| Confirmation only | `Promise<void>` | `saveDraft` resolves after the write is confirmed. |
| Different actions for expected outcomes | Discriminated union | Booking can succeed or require a new seat selection. |
| Interruption | Propagated cancellation or a documented outcome | A superseded search must not become an error toast. |

## A business outcome and a technical failure

A seat may sell out while checkout is open. The generated client in this example already maps the documented conflict to `kind: 'unavailable'`. It returns a booking on success and rejects other errors. The caller cancels an obsolete attempt with its own signal.

```ts
type BookingOutcome =
    | { status: 'confirmed'; bookingId: string }
    | { status: 'choose-seat' }
    | { status: 'aborted' };
```

Keep the type with the operation's contract. This example injects the transport so the Task can run without a screen.

```js
async function bookSeat({ seatId, attemptId, signal, reserve }) {
    if (signal.aborted) return { status: 'aborted' };
    try {
        const reply = await reserve({ seatId, attemptId, signal });
        if (signal.aborted) return { status: 'aborted' };
        if (reply.kind === 'unavailable') return { status: 'choose-seat' };
        return { status: 'confirmed', bookingId: reply.bookingId };
    } catch (error) {
        if (signal.aborted) return { status: 'aborted' };
        throw error;
    }
}
```

Here the supplied signal is the only cancellation source. If an SDK can independently abort, preserve its documented cancellation signal or error as well. If the project already propagates `AbortError`, handle it at the request owner. Avoid two incompatible ways to report the same outcome.

## Presenter decisions

- `confirmed` allows navigation to the booking. Use the returned ID.
- `choose-seat` clears the invalid selection and offers another choice through the owning flow's action.
- `aborted` leaves the current UI alone. An old operation cannot clear a newer loading flag.
- A rejected promise reaches the current request owner's error path. Keep a single feedback channel and release resources even on cancellation.

In every branch, check operation identity before publishing effects. Cancellation after sending a write does not prove that the server discarded it. Reconcile an unknown result before retrying or use the same idempotency key according to the API contract.

## Verify the boundary

Call the Task without React. Write one case per outcome the Task defines, in one table of cases. Add an abort case only if the Task accepts a signal. A transient failure must never masquerade as an unavailable seat.
