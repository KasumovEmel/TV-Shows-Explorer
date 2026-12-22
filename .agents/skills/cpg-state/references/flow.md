# Invalidate only the steps that depend on a changed answer

Read when the task involves a multi-step flow where a changed answer must invalidate later steps. Revisions and request IDs belong to that case only.

Consider a checkout flow. The country determines delivery options. A chosen option determines the price quote. The contact email is independent. A single flow instance owns its draft across routes.

```text
flows/checkout/
  index.ts
  store.ts
  routes/
  logic/tasks/changeCountry.ts
  logic/tasks/confirmOrder.ts
```

The public entry exposes the route registration and any action needed to start the flow. Keep the draft and transition methods private. A screen sends a new country to a Task. The Task applies the transition to the current snapshot before starting dependent work.

## Specify the transition

```js
function changeCountry(draft, country) {
    if (draft.country === country) return draft;
    return {
        ...draft,
        country,
        deliveryId: null,
        quote: null,
        revision: draft.revision + 1,
    };
}
```

Revisiting a step leaves the draft unchanged. Changing only the delivery option clears the quote and advances the revision while preserving the country. No change to a contact field invalidates delivery in this example. If a carrier uses the full address, include it among the inputs that invalidate the quote.

## Check identity before committing

Each new attempt receives a unique ID. Each request also gets an independent ID, even on a retry for the same draft. The owner cancels obsolete work, clears obsolete pending flags and errors, and compares identities on completion.

```js
function canPublishQuote(current, request) {
    return current != null &&
        current.attemptId === request.attemptId &&
        current.revision === request.revision &&
        current.activeRequestId === request.id;
}
```

Apply the check to success, errors and cleanup that changes shared flags. Release each request's own resources even if it is stale. Never use country equality as a substitute for operation identity.

## Verify the flow

Check the transitions the task adds or changes.

1. Back and Next keep every valid answer.
2. Changing country A to B clears the delivery choice and quote at once and keeps the email.
3. Switch back to A and finish the first A request last. Its quote cannot replace the current one.
4. A rejected confirmation keeps the valid draft for retry. Success or cancellation retires the entire attempt.
