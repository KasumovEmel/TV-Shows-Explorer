---
name: cpg-ui
description: Implement and check responsive layouts, themes, styling, accessibility, localization and motion for web and native interfaces.
---

# Implement a UI change

Identify the interaction, target devices and supported themes. For web work, use the browser guidance below. Follow [layout and accessibility checks](references/layout.md) for responsive changes, skeletons, focus, translations and reduced motion.

Check the same interaction with keyboard input and at both sides of a breakpoint. Report what you could verify on each platform.

## Modern Web Guidance

- Always consult [Modern Web Guidance (MWG)](https://github.com/GoogleChrome/modern-web-guidance) first when designing, implementing or reviewing HTML, CSS or browser JavaScript, including React web apps. Skip this step for backend, native or tooling work with no web behavior.
- Use the installed `modern-web-guidance` skill or run `npx -y modern-web-guidance@latest search "<query>"` (Node.js 22+). Search each capability separately in 2–5 English words, for example `confirm dialog`. Omit framework and project names. If results are weak, rephrase once and check the catalog with `npx -y modern-web-guidance@latest list`.
- Read matching guides in full with `npx -y modern-web-guidance@latest retrieve "<id>"`. Apply their platform guidance and fallbacks for the supported browsers. Verify the result against those guides. Use the project's architecture rules for ownership and React patterns.
- Offline, search and read `skills/modern-web-guidance/guides/` in a local MWG checkout. If access fails, report the missing check. If the catalog has no match, continue with the applicable project rules.
