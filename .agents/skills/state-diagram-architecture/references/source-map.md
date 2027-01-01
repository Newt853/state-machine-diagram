# Where to investigate

Use paths as starting points. Follow imports in the installed version if layout changes.

| Change | Project entry | Source and behavior to inspect |
| --- | --- | --- |
| Controls, icons and menus | src/main.ts, vite.config.ts, src/components/explorer | @nuxt/ui/dist/runtime/components and composables. Follow ContextMenu into ContextMenuContent and its primitives for positioning, focus and dismissal. Check item slots and theme before adding CSS or wrappers. |
| Editing | src/components/common/transitionCondition | Inspect Editor.vue, EditorSuggestionMenu.vue, EditorMentionMenu.vue and useEditorMenu, then installed TipTap Suggestion and ProseMirror handlers. Verify options, plugin keys, matching, insertion, Escape and unregister behavior. Keep history and selection native. Evaluate decorations for visual-only changes and marks or nodes for persisted semantics. |
| Canvas | src/composables/canvas-flow.ts and src/components/canvas | Trace setupVueFlow, useVueFlow, handles, edge paths and node events in @xyflow/vue. Use slots and provided utilities before custom hit testing, drag or zoom. |
| Shared state and persistence | src/store/state-machine.ts, src/schema/registery.ts, src/services/migrations | Trace Pinia actions, Zod validation, schema versions and migration order. Derive types from schemas. Exercise old and invalid data when changing persisted shape. |
| Desktop | src-tauri/src/lib.rs, Cargo.lock and capabilities | Inspect registered plugins, matching crate sources and frontend bindings. Check existing commands, serialization, permissions and failure paths before adding IPC. |
| Build and tests | package.json, pnpm-lock.yaml, tsconfig.json, tests/architecture | Inspect existing scripts, Vue SFC compiler and TypeScript APIs before adding tooling. Match import aliases to Vite and tsconfig. |

For example, a request for a searchable menu starts by checking the installed menu's
filtering, slots and keyboard behavior. A missing label format calls for an item slot.
A missing matching rule calls for examining the plugin options. Neither gap on its own
justifies reimplementing menu positioning or focus management.
