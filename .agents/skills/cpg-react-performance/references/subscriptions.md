# Subscriptions, callbacks and effects

## Subscribe or read on a click?

Ask what should happen if the value changes and the user does nothing.

- If a label, a button's availability, or an effect must change, subscribe in the Presenter or hook to the smallest value that drives it.
- If only a handler needs the current value, read it there. For example, read the submitted fields from the form event or call the form's public `getValues()` method.
- If only a Task needs the current Store value, read it inside the Task through a plain function. Other callers can then run the Task without fetching the same data. Hooks stay at the top level of a component or hook.

### Export favorites

The button always says “Export” and stays enabled. A click saves the current list of favorite IDs, including an empty list. The Presenter receives `saveFile` as a prop and passes `onExport` to a memoized button.

This subscription makes the component render and replaces the callback whenever the favorites list changes.

```ts
const favorites = useFavorites()
const onExport = useCallback(() => saveFile(buildFavoritesExport(favorites)), [favorites, saveFile])
```

Move the read into the Task. Reuse the same selector in the Store's hook and getter. The hook `useFavorites()` subscribes to changes. The getter `getFavorites()` returns `selectFavorites(store.getState())` for the current Store instance without subscribing.

```ts
// logic/tasks/buildFavoritesExport.ts
export function buildFavoritesExport() {
  return JSON.stringify(getFavorites().map(item => item.id))
}
```

```ts
// usePresenter.ts
const onExport = useCallback(() => saveFile(buildFavoritesExport()), [saveFile])
```

The callback still depends on `saveFile`. Removing `favorites` from the original dependency list alone would leave the old list in the closure. Use `useCallback` only when a consumer benefits from a stable function.

Replace favorite A with B without a click. This change alone should cause no render of the export button and no export. Invoke the original handler with the same `saveFile`. It must export `["B"]`. Clear the list and click again. Expect `[]`.

### When the decision changes

- For “Export (3)”, subscribe to the count. Replacing a favorite without changing the count must still export the new IDs.
- If a confirmation dialog promises to export the IDs it shows, pass those IDs explicitly. Keep that snapshot across `await` even if the Store changes.
- Keep local drafts in the component. If a callback uses a prop or local state directly, keep it in the dependencies. Do not introduce a Store just to shorten the list.

## Keep subscriptions independent

Select the smallest stable result the UI uses, such as `isOverLimit` for a warning. A selector returning a fresh object on every read defeats identity checks. With `useSyncExternalStore`, keep the snapshot reference until the data changes and keep the subscribe function stable.

If many rows observe one source, share the underlying listener through the source owner. Start it with the first subscriber and release it after the last one leaves. Give independent connections separate lifetimes. Switching a room must leave an unrelated preferences subscription alone.

## Decide what restarts an effect

Send a message in the submit handler. A change to the text or theme must never repeat the send. Use an effect to keep an external connection synchronized with the room. Build its options inside the effect from the primitive inputs that identify the connection. Keep every reactive dependency.

When an event from that connection needs the latest notification callback, React 19.2+ provides [useEffectEvent](https://react.dev/reference/react/useEffectEvent). This example assumes that `subscribeToRoom` returns the unsubscribe function.

```ts
// logic/hooks/useRoom.ts
export function useRoom({ roomId, notify }: RoomOptions) {
  const onMessage = useEffectEvent(notify)

  useEffect(() => {
    return subscribeToRoom({ roomId, onMessage: message => onMessage(message) })
  }, [roomId])
}
```

Call the Effect Event only from the effect or its listeners. Its identity can change. Omit it from the effect dependencies and keep it out of button handlers and props. Keep `roomId` reactive. On earlier versions, include `notify` and resubscribe, or use a ref updated after commit if reconnecting is costly and the listener must read the latest callback.

Replace `notify` in the same room and deliver a message. The new callback runs once. Switch rooms and check that the old listener is gone. Remount under StrictMode and check the number of active listeners after cleanup.

Run application initialization that must survive component remounts in the application entry point. Keep resources that require teardown in the lifecycle of their actual owner.
