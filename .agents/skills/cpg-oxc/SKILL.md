---
name: cpg-oxc
description: Use only when asked to check import paths and order or configure Oxfmt and Oxlint in a React and TypeScript browser app, including editor integration and setup verification.
---

# Set up Oxfmt and Oxlint

For an import check, follow [Check imports](references/oxc.md) using existing tools. Report findings without installing tools, changing aliases or editing source files.

## Configure tools on request

1. Locate the app's package.json, package manager, TypeScript configuration and existing lint and formatting settings.
2. Follow the [setup guide](references/oxc.md). Preserve unrelated scripts and adapt the preset to existing paths. Keep changes limited to tooling configuration, dependencies and the lockfile.
3. Run the read-only formatting and lint checks. Report configuration errors separately from findings in application code. Leave source files unchanged.
