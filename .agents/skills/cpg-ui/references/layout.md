# Choose the smallest layout change

| Difference | Location | Expected result |
| --- | --- | --- |
| Size or layout | Component styles. On the web use media or container queries | Focus, text, and the active request persist. |
| Composition of one screen | Two child views with shared parts in the screen `components/` directory | A switch preserves filters and starts no second request. |
| Available transitions | Separate route tables | Direct links and Back work in both variants. |
| Behavior depends on width | A subscription to the smallest required value | The same value triggers no new action. |

Choose a breakpoint where the content stops fitting. If a description fills the row through 1023 px, compare 1023 and 1024 px. For a container query, change only the width of the parent. Use CSS for a purely visual change.

## Check the View

- Keep styles, the skeleton and private assets beside the component. With CSS Modules, import classes from `styles.module.css` through `styles`. With React Native or Unistyles, keep `StyleSheet.create` and theme variants in `styles.ts`.
- Use tokens for colors, sizes and states. Keep color token names identical in light and dark themes. Size the skeleton in the component's styles to match loaded content. Verify both themes and zero layout shift on replacement.
- For i18next, add keys to all supported dictionaries. Call `t()` in the Presenter. Pass prepared text to the View, including the accessible name. Test a language change, a long label, and a late dictionary load.
- Test keyboard controls, visible focus, and the selected state. After a menu closes, check that focus returns. Keep links as links.
- For View Transitions, respect the preference for reduced motion. If an animation starts, wait for it to finish. If the UI skips the effect, finish the action immediately.
