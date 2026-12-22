# Review a search panel and a checkout flow

Compare the public behavior before and after the change. Use concrete callers and a reproducible case. A private implementation change that preserves the contract may need no caller changes.

## Search panel

Suppose a patch returns `{ ...useSuggestions(query), setDraft }` from a Presenter. The View now reads the controller to abort on clear and treats `rows.length === 0` as a successful empty search.

1. List what the View uses. It needs display rows, the current phase and named input, clear and retry actions.
2. Follow the clear event. A raw setter can bypass the timer and cancellation. The owning hook should stop obsolete work when its query becomes inactive.
3. Hold the request pending. Does the screen display “no matches” before any success? Reject the request and check that failure stays distinct from a successful empty response.
4. Trace the network call. For ready-to-render data one hook can call the generated client. If a separate rule filters destinations for all callers, the hook invokes a Task that performs the one request. Flag a forwarding wrapper only when it has no independent responsibility.
5. Check every export. Replace a broad re-export with the component and the public types its callers use. A caller should never need `logic/hooks` from another branch.

Example finding — `SearchPanel.tsx` displays an empty result during the first pending request. Present the prepared loading phase until a current response succeeds. Check initial, loading, failure, empty and filtered results separately.

## Checkout

A country determines the shipping method and quote. Back must preserve a valid draft. A country change must invalidate only dependent choices.

- Switch A → B → A. Complete the first A last. A country equality check alone can publish a stale quote. Check the attempt, revision and request identity before committing.
- Follow a seat conflict and a network outage to the UI. The former asks for another selection. The latter preserves input for retry. A canceled attempt should produce neither message.
- Check the API entry point, transport, adapter and Task. An adapter renaming a provider field should leave the View unchanged.
- Switch accounts during an event subscription. Verify one active subscriber and no cross-account update. Check that the library receives its transport and identity reader from the app.
- If one module imports another, trace the real files and public entries. A direct import into another flow's private step violates the boundary even when there is no cycle.

State which checks ran. Label a suspected race as a risk when its triggering conditions have not been established.
