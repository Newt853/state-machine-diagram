# State Machine Diagram

These rules cover the whole repository, including frontend, desktop, dependencies and tests.

## Reuse is mandatory

For feature work, fixes, refactors, dependency changes and architecture reviews use
$state-diagram-architecture. Read [.agents/skills/state-diagram-architecture/SKILL.md](.agents/skills/state-diagram-architecture/SKILL.md)
directly if discovery is unavailable. A review request grants no implementation scope.

Before coding, trace the existing project path and inspect the relevant installed implementation
and types at the resolved version. Record the source paths, symbols and chosen reuse path in a
short architecture note in the task response. Documentation or a package name alone is insufficient.

Prefer direct reuse, configuration, slots, composables, official extensions, then a narrow adaptation,
in that order. Reject parallel implementations of framework behavior. Convenience, styling and
unverified assumptions do not justify exceptions. Require a durable decision and regression test
for a new abstraction that duplicates behavior, a new dependency or a policy exception.
Preserve public APIs, theme, accessibility, lifecycle and existing data contracts.

## Boundaries

- Use the Vue/Vite entry point and Nuxt UI plugin. Keep theme defaults in vite.config.ts.
- Use Nuxt UI for controls, menus, icons and overlays. Keep editor mechanics in UEditor,
  TipTap and ProseMirror. Never implement competing selection, history or suggestion systems.
- Keep canvas interaction in @xyflow/vue and the existing canvas composables.
- Keep shared machine state in Pinia, persisted shape in Zod schemas and upgrades in migrations.
  Keep schemas and migrations independent of views, stores, desktop APIs and browser state.
- Reuse Tauri commands and plugins with the minimum capabilities needed. Review Rust and
  frontend boundaries together. Do not widen permissions as a side effect of UI work.

## Verification

Run `node --test tests/architecture/architecture.test.mjs` for code or dependency changes. The build runs it too.
Run relevant behavior tests and `npm run build` for frontend changes. For Rust changes run
`cargo test --manifest-path src-tauri/Cargo.toml` when available.
Inspect actual interactions for changed UI. Report failures, skipped checks and known limitations.
A green static check cannot prove reuse. Reject unexplained duplicate behavior in review.
Never relax a rule, hide a file or expand the dependency baseline just to pass tests.
