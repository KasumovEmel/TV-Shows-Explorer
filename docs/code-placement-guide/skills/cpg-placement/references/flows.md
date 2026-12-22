# Flows own one attempt across dependent screens

Finish the sentence “This attempt starts when … and ends when …”. Identify what the next screen needs from earlier answers, what Back must preserve and what cancellation discards. A flow is useful when those rules span screens and no existing owner keeps them together.

## Separate progress from navigation and requests

| Situation | Smallest owner |
| --- | --- |
| A registration form reveals a password panel after an email field. | `SignUpPage/` owns both panels and the input values. |
| Login links to password recovery. Each can finish independently. | Keep separate pages and a normal route link. |
| One submit action reserves stock and then creates an order. | One Task owns the prerequisite, result and retry behavior. |
| A parent route already preserves the draft and controls which step can open. | Keep that parent and its private children. |
| Address, delivery and confirmation have separate routes. Editing an address affects later choices. Each page tries to repair the others' state. | Give the checkout attempt one owner in `flows/checkout/`. |

A progress bar, several tabs or a sequence of API calls alone tells you very little about who owns progress.

## Move the attempt, keep the cart

Suppose the app currently puts each step in `app/pages/`, progress in `app/components/CheckoutProgress/` and selection state in three Presenters. Going Back loses the draft. Opening confirmation from a link bypasses the delivery check.

```text
flows/checkout/
├── index.ts
├── routes.tsx
├── store.ts
├── pages/
│   ├── AddressPage/
│   ├── DeliveryPage/
│   └── ConfirmationPage/
├── components/CheckoutProgress/
└── logic/tasks/
    ├── changeCountry.ts
    └── confirmOrder.ts
```

Move the pages that only exist as checkout steps. Keep the progress component here when several steps use it. Store one draft per attempt. An existing parent or provider can hold it instead of a separate `store.ts`. If two checkouts can run in parallel, isolate their drafts by instance.

| Decision | Owner |
| --- | --- |
| Start, allowed transitions, prerequisites, completion and cancellation | Checkout flow |
| Address input, field focus and local error display | Address page Presenter and hooks |
| Clear the old quote when its inputs change | `changeCountry` or the Task for the changed input |
| Reserve stock before submitting the order | `confirmOrder` Task. It receives data and returns an outcome. |
| Which screen to open after the outcome | Presenter follows the flow's transition rules. The Router performs navigation. |
| Cart items that survive cancellation | Existing cart owner. Read them through its public operations. |
| Saved addresses used outside checkout | Account owner. The draft keeps the selection for this attempt. |
| Order details available long after checkout | Independent order page |

## Let the application register the flow once

```ts
// flows/checkout/index.ts
export { checkoutRoutes } from './routes';
```

The route table imports `checkoutRoutes` from `~/flows/checkout`. Define each URL once in the flow's route definitions. Keep step components, guards and the draft private. Expose a start action only if an external caller needs to initialize an attempt. A direct URL still has to satisfy the same prerequisites.

## Follow one draft

Back preserves all valid answers. Changing the country clears the delivery method and quote that depend on it and keeps the email. Opening confirmation without a valid delivery choice redirects to the first missing step. Success or explicit cancellation retires the attempt and leaves the cart intact. The cpg-state skill covers invalidation of dependent steps and stale responses.

## A second example and a reason to simplify

In `flows/verifyIdentity/`, document capture, address entry and review share one verification attempt. Keep `DocumentPreview/` under the flow's `components/` only if multiple steps use it. Replacing the document invalidates checks tied to its ID. Keep an independent address. One verification flow needs no surrounding module.

If checkout becomes one self-contained form, move the draft and handlers to `CheckoutPage/`. Keep dependent requests in a Task. Check old links, lazy imports, Back and retry before retiring the step routes.
