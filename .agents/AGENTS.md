# Code Placement Guide

Read this file first. Then open only the skills for the decisions in your task. Most tasks need one to three. Open a `references/` file only when the condition in its link states a fact of your task. Doubt alone is no condition. The paths in this table start at the root of Code Placement Guide.

| Decision | Skill |
| --- | --- |
| The task adds a file or directory or gives code a second consumer. Which path, imports and `index.ts` exports does it get? When to add a feature, flow or module? | [cpg-placement](skills/cpg-placement/SKILL.md) |
| The task extracts, shares, merges or splits functions. Which ones belong together, and in which file? | [cpg-functions](skills/cpg-functions/SKILL.md) |
| Who owns a value, derives UI state, updates a Store or invalidates later steps? | [cpg-state](skills/cpg-state/SKILL.md) |
| What do a View, a Presenter and hooks own? Who starts a screen request or wires up the app? | [cpg-client](skills/cpg-client/SKILL.md) |
| Which Task owns a business rule? What does it return on success, failure or cancellation? | [cpg-tasks](skills/cpg-tasks/SKILL.md) |
| Does the task create a library under `src/lib/` or change its core, an adapter, its public entry or injected dependencies? Skip this skill when the task only calls an existing adapter, hook or client. | [cpg-lib](skills/cpg-lib/SKILL.md) |
| Where does an API, server operation, or provider format change? | [cpg-server](skills/cpg-server/SKILL.md) |
| Review only. Does a change preserve ownership, public contracts and dependency boundaries? | [cpg-review](skills/cpg-review/SKILL.md) |
| How should a new TypeScript project be configured? | [cpg-project-setup](skills/cpg-project-setup/SKILL.md) |
| How should Oxfmt and Oxlint be configured? | [cpg-oxc](skills/cpg-oxc/SKILL.md) |
| Which naming, signature and async conventions apply? | [cpg-code-style](skills/cpg-code-style/SKILL.md) |
| How should layout, themes, accessibility and localization work? | [cpg-ui](skills/cpg-ui/SKILL.md) |
| How should React rendering and loading be profiled and optimized? | [cpg-react-performance](skills/cpg-react-performance/SKILL.md) |
| How should tests, fixtures and regression checks be designed? | [cpg-testing](skills/cpg-testing/SKILL.md) |

## How to apply the rules

Start with the actual caller and trace the result. Before writing code, name the smallest change that satisfies the task. For a review alone, report findings without editing files. For implementation, check affected consumers. Report the checks you ran, any behavior you changed outside the task and the risks you left alone. State any assumptions about unavailable code.

Paths start at the current application's source root. Substitute the actual owner for `<owner>`. In other languages, keep the same boundaries and use the local module system.

## Shared rules

Every skill relies on these rules. Each skill states its own rules once.

### Rule levels

- **MUST** marks a requirement. **MUST NOT** marks a prohibition. Apply both within the stated scope and check explicit exceptions.
- **SHOULD** marks a recommendation. A concrete trade-off can justify another choice. **MAY** marks a permitted option. Examples illustrate decisions without adding requirements.

### Task boundary

These rules take priority over every other rule in the guide.

- **MUST** — Change only what the task requires. Preserve observable behavior outside it. This covers responses of other routes, data order, rendering of invalid data, signatures of public operations and exports. On an existing screen it covers what the user sees and tests check: DOM structure, `data-` attributes, accessible names and roles, appearance, the initial state with its enabled controls and absent errors, and how long an existing message stays. A new input check shows its error after the user acts unless the task says otherwise. Code that showed a value must not start throwing. Leave existing types where they are and documentation as it is.
  - **MAY** — Make the smallest change to adjacent behavior when the task cannot be solved without it, such as a new argument that existing callers can omit on a public operation the task must also work through. Name that change in the report.
- **MUST** — Apply the rules on structure, cancellation, races, errors and invariants only to code the task creates or changes. Existing code that works keeps its shape, even where it differs from the guide.
- **MUST NOT** — Add cancellation, validation, `aria` attributes, duplicate-action guards, global handlers or other hardening to existing code. In new code add them only when the task or a rule of the opened skill requires them. Never handle a state that the current interface and public contract cannot reach, such as a second start while the button is disabled or an action on an item that is no longer selected. List such risks and other ideas in the report.
- **MUST NOT** — Rename, move or delete existing code unless the task cannot be done otherwise. A move is part of the task when the task gives code, markup or styles a second consumer, or a component a second source file. Then keep one implementation at the closest common owner, for markup and styles one shared component, and never copy them into the second consumer. Keep the public import path. A CSS class name is internal when a search of tests, other styles and documentation finds it only in the moved files. Give the shared component neutral names then: a status badge of a list row that a card now needs becomes `components/StatusBadge.tsx` with `status-badge` classes. When the old names are referenced elsewhere, keep them and say so in the report.
- **MUST** — Extend the current owner and its mechanism in place. Replacing a state mechanism or restructuring directories is a separate task.

### Ownership

- **MUST** — Choose the closest common owner of real callers. Identify the inputs, result, failure modes, permitted effects and lifetime of the data. Keep one implementation and expose only operations that callers need.
- **MUST** — Share one hook or function at the closest common owner when two owners need the same behavior and differ only in a policy such as a filter, an admission rule or a text, so that one requirement would change both. Pass the policy as a parameter. When more than the policy differs, keep two owners.
- **MUST** — Create a file, directory, type file or hook only for code that exists now and a consumer that needs it. A step with one caller stays in the caller's file.

### Naming

- **MUST** — A name says what a value holds or what a function does and returns. One quantity keeps its name and unit along its whole path. Values that differ in rounding, clamping or unit get distinguishable names.
- **MUST NOT** — Give the `use` prefix to a function that calls no React hook. Never create a directory for one file with one caller, such as `logic/utils/` for a single formatter.

### Tests

- **MUST** — Test the behavior the task requires. For each new public operation write one success case and one case for each error or cancellation path the task introduces. Test existing behavior only when the task changes it.
- **MUST NOT** — Test one scenario at more than one level, such as function level and again at Task, handler or screen level.
- **SHOULD** — Use a table of cases such as `it.each` for similar inputs.
- **MAY** — Skip a check in a skill's Verification section when the task does not touch the case it names.
