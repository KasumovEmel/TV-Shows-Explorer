# Keep business outcomes independent of HTTP

Read when the task involves a Task with several business outcomes that a handler maps to HTTP statuses. Idempotency keys and abort checks apply only where the contract defines them.

A booking endpoint accepts a seat ID and a logical attempt ID. Assume the HTTP contract defines a created booking, a seat conflict and a retryable service failure. Check the actual contract in the target application before choosing statuses.

| Decision | Owner |
| --- | --- |
| Create repository and provider adapters, inject the clock, shut them down | Service entry point |
| Validate the body, read the authenticated account, convert results to HTTP | Handler |
| Determine which seats can be booked and apply the operation's policy | Task |
| Atomically check availability and persist the booking for this attempt | Repository |
| Translate provider errors and raw fields to the service model | Adapter |

## Keep the handler thin

```ts
// bookings/handlers/createBooking.ts
export async function createBooking(request: ValidatedRequest, services: Services) {
    const result = await bookSeat({
        accountId: request.session.accountId,
        seatId: request.body.seatId,
        attemptId: request.body.attemptId,
        signal: request.signal,
        bookings: services.bookings,
    });

    switch (result.kind) {
        case 'created':
            return { status: 201, body: { bookingId: result.id } };
        case 'unavailable':
            return { status: 409, body: { code: 'SEAT_UNAVAILABLE' } };
    }
}
```

This Task returns the two documented business outcomes. A provider outage follows the service's error mapping. A canceled operation keeps its cancellation semantics. Neither becomes a seat conflict. The generated client can convert the documented `409` to an unavailable result at its boundary. The client Presenter chooses the user's next screen.

Validate access on the server independently of client visibility. Check access again at the actual write if it can change while waiting. A canceled request may already have committed. For idempotent retries, bind the key to the account and operation and reject incompatible reuse.

## Change one side at a time

- Provider changes `seat_no` to `seatId`. Update the adapter and its fixture. Preserve the public response and client callers.
- The API adds a new conflict reason such as an expired quote. Update the contract and generated operations, handler, consumer mapping and Presenter decisions together. Keep unknown failures distinct.
- If the contract defines idempotent retries, submit the same attempt twice. The original buyer recovers the same booking. Only one of two independent buyers acquires the last seat.
