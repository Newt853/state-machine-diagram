# SMEL integration

Vue 3.5.47 and Nuxt UI 4.13.1 run under Vite. Keep the existing Pinia transition.condition
string. Use JSON paragraphs in UEditor with starterKit, mention and image set to false.
Editor.vue treats string values as HTML or Markdown. Both reinterpret literal punctuation.
Keep the latest JSON after edits to preserve hard breaks, history and selection.

Use @tiptap/core Extension.create and @tiptap/pm Plugin with prosemirror-view 1.44.3
Decoration.inline. Marks would persist style and affect typing. Nodes would change cursor
and deletion behavior. Cache the projection by immutable document. Selection-only transactions
reuse decorations. A changed backtick can affect every subsequent paragraph, so recompute the
document on edits. Revisit incremental scanning if profiling shows long document delays.

EditorSuggestionMenu.vue deletes the match before executing a kind handler. It exposes no
renderItem or custom filter and would delete disabled items too. EditorMentionMenu.vue inserts
structured references. Use the public @nuxt/ui/composables/useEditorMenu with its existing
Suggestion plugin, VueRenderer, Floating UI, icons, group display, keyboard and cleanup.
In useEditorMenu.js selectableItems excludes labels and separators only. Map disabled rows to
labels. Escape in its global key handler only removes the popup. Dispatch exitSuggestion
before that handler, restricted to this editor's active plugin. Remove these adaptations when
upstream supports these behaviors directly. No library implementation is copied.

Declare TipTap core, pm, vue-3 and suggestion 3.35.2 directly to use public extension,
position, editor type and session APIs under pnpm isolation. Match Nuxt UI's resolved
versions to avoid duplicate plugin identities. Use local Lucide data for offline desktop icons.
Use Vitest with jsdom for real editor transactions, Vue Test Utils for component tests and
Playwright for actual layout, icons, keyboard and teardown. Node tests alone have no DOM
or browser layout. Keep DOM and browser dependencies out of production imports.
Run the engine, editor, browser and architecture suites on upgrades. Verify that invalid
boundaries stay plain, disabled entries cannot replace text, Escape ends a session,
and switching transitions preserves raw content. Whitespace ends identifiers, so in
'&hit name' only '&hit' is semantic. No input registry exists in schema v1. Supply
starter input names and learn other references from existing conditions without changing v1.
