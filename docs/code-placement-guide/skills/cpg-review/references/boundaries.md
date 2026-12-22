# Architecture review examples

| Change | Expected boundary | Edge case |
| --- | --- | --- |
| New utility beside old helpers | With several callers it lives in `logic/utils/`. With one caller it stays in the caller's file. | Only a fix to an existing helper stays in `logic/helpers/` |
| Child import | The parent passes an event via props | Reject `../usePresenter` even without a cycle |
| Group functions | Both operations agree on the same value | An import of one operation does not trigger side effects from the other |
| Replace a file with a directory | The old call reaches the new entry point | No file with the same name remains. Private steps stay private. |
| Move a component | Both screens use the shared entry point | After you remove one branch, the other keeps its styles, types, and state. |
| Add a feature | Independent screens update one favorites list through its public actions | A star driven by props needs only a component. Check that sign-out clears the list. |
| Add a flow | Separate verification routes share one draft. Back preserves it. Cancel clears it. | A single screen calling two APIs in order needs only a Task. |
| Group client code in `modules/` | Show which independent scenarios were hard to find and check their URLs after the move | Reject a module-wide index. Imports in both directions between folders require a file-level cycle check. |
