# Choose between a direct API call and a Task

Read when the task adds an API call that no hook or Task makes yet. The `signal` and `attemptId` arguments belong to projects whose operations already take them. Never add them to an existing signature.

Start from the result the caller needs. The same endpoint can serve both examples below. Choose one request initiator per action. Never fetch the list in the hook and fetch it again in the Task.

These TypeScript excerpts assume a generated `listCountries({ signal })` operation and an existing React hook called `useRequest`. The hook accepts a stable loader, starts it on mount and when its identity changes, and returns data, loading state and error. It aborts obsolete work and ignores late completions. Use the project's equivalent.

## 1. The hook needs the API response as it is

A profile form lets the user choose any country. The server already returns the list the picker needs. Keep the loader in `ProfilePage/logic/hooks/useCountries.ts`.

```ts
import { listCountries } from '~/api/generated/catalog';
import { useRequest } from '~/lib/requests';

function loadCountries(signal: AbortSignal) {
    return listCountries({ signal });
}

export function useCountries() {
    return useRequest(loadCountries);
}
```

The loader adapts the argument shape. It makes no business decision. A Task that merely forwards this call adds no rule.

## 2. The hook needs an answer to a business question

Checkout asks where a particular product can ship. The catalog returns all countries, including destinations excluded for that product. Both checkout and a shipping estimator need the same eligibility rule. Assume their closest common owner is `app/`.

In `app/logic/tasks/loadShippingCountries.ts`, return only eligible destinations. The product snapshot contains a read-only list of excluded country codes.

```ts
import { listCountries } from '~/api/generated/catalog';
import type { Product } from '~/catalog';

type ShippingRequest = { product: Product; signal: AbortSignal };

export async function loadShippingCountries({ product, signal }: ShippingRequest) {
    const countries = await listCountries({ signal });
    const blocked = new Set(product.blockedCountryCodes);

    return countries.filter(country => !blocked.has(country.code));
}
```

Expose this operation through `app/loadShippingCountries.ts`. Both consumers import that public entry point. In `CheckoutPage/logic/hooks/useShippingCountries.ts`, connect the selected product to the loader.

```ts
import { useCallback } from 'react';
import { loadShippingCountries } from '~/app/loadShippingCountries';
import { useRequest } from '~/lib/requests';
import type { Product } from '~/catalog';

export function useShippingCountries(product: Product) {
    const load = useCallback(
        (signal: AbortSignal) => loadShippingCountries({ product, signal }),
        [product],
    );

    return useRequest(load);
}
```

Keep the product reference stable until the snapshot changes. The hook owns cancellation and loading state. The Task knows which countries qualify. The server must also validate the destination when accepting an order.

- Return France and Italy from the catalog and exclude Italy for the product. Call the Task without React and expect France only.
- A rejected request must reach the hook as an error. An empty list means no eligible destinations.
- If the API later guarantees the exact eligible list, the hook can call that operation directly once no client rule remains.

## 3. One action needs several steps

A checkout must reserve stock before it can submit an order. The second call requires the reservation ID. Keep both calls inside `CheckoutPage/logic/tasks/placeOrder.ts`.

```ts
export async function placeOrder({ items, attemptId, signal }: PlaceOrderParams) {
    if (!items.length) {
        throw new EmptyCartError();
    }

    const reservation = await reserveStock({ items, attemptId, signal });
    signal.throwIfAborted();

    return submitOrder({ reservationId: reservation.id, attemptId, signal });
}
```

This example assumes the server expires unused reservations and deduplicates both operations by the same attempt ID on retry. Abort stops local work. It cannot undo a write already accepted by the server.

The Presenter navigates only after success. An empty cart sends no requests and a failed reservation prevents submission.

## 4. A Task can run without a request

In `SearchPage/logic/tasks/selectGenre.ts`, changing the genre resets pagination and preserves the query.

```ts
export function selectGenre({ criteria, genre }: SelectGenreParams) {
    return { ...criteria, genre, page: 1 };
}
```

The Presenter can call this function directly. The existing results hook reacts to changed criteria and loads data once. Switching genres on page 3 preserves the query and returns page 1. The Task itself starts no request.
