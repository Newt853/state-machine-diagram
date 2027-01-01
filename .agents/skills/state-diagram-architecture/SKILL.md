---
name: state-diagram-architecture
description: Enforce reuse and review architectural decisions in State Machine Diagram. Use when planning, implementing or reviewing features, fixes, refactors, tests and dependencies across Vue, Nuxt UI, editors, canvas, stores, schemas and Tauri. Skip unrelated prose edits.
---

# State Diagram architecture

Stay within the requested scope. For an audit, return findings with file locations and proposed
fixes without editing. For implementation, complete the following investigation before writing code.

## Establish evidence

1. Trace the actual caller, state owner and data flow. Search for project components, composables,
   services, tests and existing variants. Check the relevant manifest and lockfile and confirm the
   resolved version against installed code. Treat generated declarations as navigation aids.
2. Follow [the project source map](references/source-map.md) for the affected subsystem.
   Read implementation bodies and types, including delegated behavior and cleanup. If local
   source is missing, inspect matching tagged upstream source. If evidence remains unavailable,
   report the gap and continue independent work. Missing evidence cannot justify a replacement.
3. Give a brief note before implementation covering the requirement, existing working paths,
   exact version and file/symbol evidence, uncovered behavior, chosen extension and checks.
   If no gap exists, reuse directly. Keep routine notes in the conversation.

## Decide and review

Try existing components first, then props, slots, theme, composables, plugins or official
extensions. Only adapt the smallest incompatible surface. Preserve upstream defaults,
keyboard navigation, accessible names, focus restoration, events, item slots, icons and disposal.
Keep domain-specific behavior in one owner. Avoid wrappers that only rename existing APIs.
Check actual framework lifecycles with multiple instances and remounts when relevant.

For a new dependency, custom substitute, copied implementation or test-rule exception,
write a decision under docs/architecture/decisions/ in the same change. Include all of the following.

- The exact failing scenario and reproducible evidence from the installed source.
- Options tried in order and why each lower-cost option fails that scenario.
- The smallest custom behavior, retained upstream responsibilities and public contract.
- Costs for performance, types, lifecycle, accessibility and upgrades. Include license and
  attribution review for copied code. State when to remove the adaptation.
- A regression test for the gap and a real integration check. Limit any rule change to the
  documented case and add a negative control proving similar violations still fail.

Reject exceptions lacking evidence. A new package requires a documented capability gap even
when it is already transitive. For JavaScript runtime additions update the reviewed package
inventory only after recording that decision. Review tooling and Cargo dependencies manually.

## Verify the result

Run the repository checks from AGENTS.md. Inspect the diff for duplicate state, handwritten
framework mechanics, unnecessary packages and regressions in public behavior. Static tests
cannot prove absence of duplication, especially through dynamic code, auto-imports or Rust.
For UI changes exercise the real host, keyboard, pointer, themes and teardown.
Report evidence, modifications, executed results and unresolved risks separately.
