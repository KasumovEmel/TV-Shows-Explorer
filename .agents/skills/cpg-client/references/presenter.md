# What stays in usePresenter?

Read when the task extracts a hook from a Presenter or makes one hook call another. A component that only renders props has no Presenter.

The Presenter is a custom React hook dedicated to one View. Start with the smallest implementation that explains the interaction. The examples below evolve the same `SearchPanel/` component. Assume the View mounts its input while the panel is open and attaches `inputRef` to it. Its text field calls `onInput(value)` with a string.

## 1. Keep opening, closing and focus together

In `SearchPanel/usePresenter.ts`, opening the panel makes its input available for focus. Closing it clears the draft. These decisions describe one interaction.

```ts
import { useEffect, useRef, useState } from 'react';

export function usePresenter() {
    const [isOpen, setIsOpen] = useState(false);
    const [text, setText] = useState('');
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (isOpen) inputRef.current?.focus();
    }, [isOpen]);

    function onInput(value: string) {
        setText(value);
    }

    function close() {
        setIsOpen(false);
        setText('');
    }

    return { isOpen, inputRef, text, open: () => setIsOpen(true), close, onInput };
}
```

A separate `useOpen` would hide one flag while leaving the rules for focus and clearing the draft in the Presenter. Keep them together. If several panels later need the same focus trap and focus restoration, extract that behavior as a unit.

## 2. Extract a request with its own lifetime

Now the panel shows suggestions after 300 ms of inactivity. Typing again or closing the panel must invalidate earlier work. The Presenter decides when suggestions are allowed. A new hook owns the request, its result and cancellation. The API already returns exactly the options the panel needs.

In `usePresenter.ts`, import `useSuggestions` from `./logic/hooks/useSuggestions`. Keep the state, focus effect and both handlers above. Replace the return statement with this block.

```ts
const query = isOpen ? text.trim() || null : null;
const { options, isLoading, error } = useSuggestions(query);

return {
    isOpen, inputRef, text, open: () => setIsOpen(true), close, onInput,
    options, isLoading, isFailed: error != null,
};
```

Call the hook on every render. Passing `null` disables work while keeping hook order stable. The visible text stays intact when the query contains only spaces.

### SearchPanel/logic/hooks/useSuggestions.ts

Assume `search` is the generated API operation. The existing `useRequest` hook accepts a loader or `null`. It aborts the previous request on loader change or unmount, ignores late completions and clears the previous result and error on reset. Check these guarantees in your project before relying on them.

```ts
import { useMemo } from 'react';
import { search } from '~/api/generated/catalog';
import { useRequest } from '~/lib/requests';
import { useDebouncedQuery } from './useDebouncedQuery';

export function useSuggestions(query: string | null) {
    const ready = useDebouncedQuery(query);
    const loader = useMemo(() => {
        if (ready === null) return null;
        return (signal: AbortSignal) => search({ query: ready, signal });
    }, [ready]);

    const { data, isLoading, error } = useRequest(loader);
    return { options: data ?? [], isLoading, error };
}
```

If all callers must apply a product eligibility rule, replace the direct API call with a Task that applies it. Keep the AbortSignal. The hook still decides when to stop waiting. The Presenter decides how to present the error. Here the View uses `isFailed` to show a fixed message.

## 3. When should one hook call another?

Suppose a second search input needs the same delay but uses a different endpoint. Extract just the timer. Both callers can reuse the timing behavior while keeping their own requests. When only suggestions need the delay, a timer inside the request effect can be enough.

### SearchPanel/logic/hooks/useDebouncedQuery.ts

```ts
import { useEffect, useState } from 'react';

export function useDebouncedQuery(query: string | null) {
    const [ready, setReady] = useState<string | null>(null);

    useEffect(() => {
        setReady(null);
        if (query === null) return;
        const timer = setTimeout(() => setReady(query), 300);
        return () => clearTimeout(timer);
    }, [query]);

    return query === ready ? ready : null;
}
```

The equality check disables the old loader as soon as the query changes. Resetting the settled value also makes A → B → A wait again. Keep the timer and its cleanup in one place. Move the hook to the closest common owner if another branch needs it. Each call still has its own timer.

## 4. Check the boundary

| Change | Where it belongs | Observable check |
| --- | --- | --- |
| The panel should keep its draft on close | Presenter | Reopen and see the original text. Closing still cancels work. |
| A second edit arrives after 200 ms | Timer hook | Only the last query starts after its full delay. |
| An old response arrives after the new one | Request hook | The latest options and loading state survive. |
| A selection must change the search criteria | Task called by the Presenter | Check the rule without rendering React. |
| A label needs a different date format | Pure function called where the label is built | Check plain inputs and outputs without a hook. |

Avoid `useStates`, `useEffects` and `useHandlers`. They scatter a single interaction across files. A hook that only returns a Task adds no React behavior. Call the Task directly. The same holds for a `usePresenter` that calls no hook. Call its pure functions from the View.
