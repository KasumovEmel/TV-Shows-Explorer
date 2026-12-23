# Configure Oxfmt and Oxlint for a React and TypeScript app

Use the [four templates](../assets/oxc/) with a browser app that has a `package.json` and a strict `tsconfig.json` covering its source files. Match import groups to the app's existing aliases. The examples below use Node.js 24 and pnpm 12.

## Set up the app

Run these commands in a new app after installing `cpg-oxc` in the project. For Claude Code, replace `.agents` with `.claude`. For a user installation or a monorepo, point Node at the installed script and keep the app as the working directory.

```sh
node .agents/skills/cpg-oxc/scripts/setup-oxc.mjs
pnpm install
pnpm format:check
pnpm lint
```

The [setup script](../scripts/setup-oxc.mjs) creates `.oxfmtrc.json`, `oxlint.config.ts`, `oxlint.rules.json` and `oxlint.a11y.json` in the app. It adds three scripts and pins Oxfmt, Oxlint, oxlint-tsgolint and the Stylistic plugin in `devDependencies`. Review the configs, manifest and lockfile. The app can then run the checks without the skill.

If `package.json` omits `type` or sets it to `commonjs`, setup uses `oxlint.config.mts` to load the config as an ES module. Use that filename in the editor settings below. The package keeps its original module type.

If a config, script or version conflicts, setup stops before writing. Compare the templates and the script's `scripts` and `devDependencies` with the app. Merge the settings you need and keep unrelated commands. For example, keep a required existing lint step and run Oxlint alongside it.

## Verify setup

Run `pnpm format:check` and `pnpm lint` from the app directory. The first reports formatting differences. The second runs type-aware checks and treats warnings as failures. Both leave source files unchanged.

## Check imports

- Run the existing lint and formatting checks without fixes. Oxfmt groups `~/` imports as internal. Oxlint flags static `@/` imports and re-exports under `src/` in TypeScript files. Scoped packages such as `@scope/pkg` remain valid. Apply this preset where `@/` is obsolete.
- For each changed import, resolve the source and target. Include type imports, re-exports and dynamic imports. Check that files moving together use `./` or `../` and independent branches use a public entry through `~/`. Inspect the actual owners manually. A relative path may legitimately reach a parent directory.
- Report the importing file, original specifier, target and suggested replacement. Flag unresolved paths separately. Leave resolver configuration and migration to project setup.

## What the files enforce

- [`.oxfmtrc.json`](../assets/oxc/oxfmtrc.json) uses four spaces, a print width of 100, semicolons, single quotes including JSX, trailing commas, spaces in `{ label }`, one JSX attribute per line and LF endings. YAML uses two spaces and double quotes. `package.json` uses two spaces.
- Imports start with side effects, then React and React DOM, other packages and built-ins, application and relative modules, then styles. Types follow values in each group. Sorting side effects can change initialization order. Check the app at startup.
- [`oxlint.rules.json`](../assets/oxc/oxlint.rules.json) treats correctness problems and unused disable directives as errors. It requires braces, rejects nested ternaries, explicit `any`, deprecated APIs and unhandled or misused promises, and fixes type-only imports with inline `type` specifiers. An explicit `void` marks an intentionally ignored promise. Handle failures inside that operation.
- [`oxlint.a11y.json`](../assets/oxc/oxlint.a11y.json) supplies 31 JSX accessibility checks, including labels, alternative text, keyboard interaction, focus and ARIA roles.
- [`oxlint.config.ts`](../assets/oxc/oxlint.ts) loads both rule files for the terminal, CI and editor. It requires blank lines around functions and hook calls, and before `return` when another statement precedes it. These fixes come from the Stylistic plugin.

## Check the paths and exceptions

- Count comments and blank lines toward 120 lines in handwritten JS and TS, including tests, types and constants. Oxlint recognizes style paths such as `styles.ts`, `CardStyles.ts` and `styles/`. Adjust exemptions to match the project.
- The browser preset gives Node globals to Rsbuild, Rstest and architecture tests. Adjust those paths for the app. Both tools skip `public/` and the generated `src/api/schema.ts`. If that file is handwritten or the generator writes elsewhere, update both ignore lists.
- In `src/`, the Axios restriction reserves the default import, `Axios`, `create`, `getAdapter` and Axios subpaths for `src/lib/http/core/request.ts`. Type imports are allowed. Match the exception to the one shared transport when its path differs.

## Enable fixes on save

With the Oxc extension in VS Code, merge these keys into `.vscode/settings.json` when the app is the workspace root. Prefix both paths with the app directory in a larger workspace.

```json
{
    "oxc.path.oxlint": "node_modules/oxlint/dist/cli.js",
    "oxc.configPath": "oxlint.config.ts",
    "editor.codeActionsOnSave": {
        "source.fixAll.oxc": "always"
    }
}
```
