---
name: cpg-react-performance
description: Diagnose measured React performance problems, repeated renders, slow typing, expensive calculations, subscription churn and loading waterfalls.
---

# Diagnose React performance

Start with one interaction. Identify the state owner, each subscriber, the code that runs during render, and any effects it starts. Check the project's React version and compiler settings before choosing an API or adding manual memoization.

## Choose the relevant checks

| Symptom | Decision | Reference |
| --- | --- | --- |
| A button updates while idle, an effect reconnects, or a callback reads an old value | Choose a subscription, a read at call time, or a fixed snapshot. Separate events from synchronization. | [Subscriptions and effects](references/subscriptions.md) |
| A child loses state, typing stalls, or an entire list renders on selection | Check component identity and state first. Then isolate expensive updates and choose their priority. | [Rendering and transitions](references/rendering.md) |
| A screen waits for unrelated work, loads code twice, or shares stale data | Trace the chain of requests, cache keys, consumers and loading boundaries. | [Client data and components](references/loading.md) |
| Rendering stays expensive with the expected number of updates | Measure the work in selectors and list transformations. Check the lifetime of any index or cache. | [Calculations during render](references/calculations.md) |

## Verify the change

1. Reproduce the interaction with representative data. Distinguish a remount from an update, a slow calculation from a repeated request, and a development check from a user-visible defect.
2. Compare the same interaction before and after. Use the React Profiler for commits, request logs for duplicate work, and the production build for bundle size or timing. Preserve correctness if React drops a memoized value.
3. Check one case where the result must change and one where it must stay stable. Report the trigger, the affected component, the observed result and any measurement you could not make.

The client patterns draw on [Vercel Engineering's React Best Practices](https://github.com/vercel-labs/agent-skills/blob/18e8440f8e9eebe072fe1617bf19af957e942a97/skills/react-best-practices/SKILL.md) (MIT). The examples use this project's View, Presenter and Task boundaries.
