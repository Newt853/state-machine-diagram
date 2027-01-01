<template><span hidden /></template>
<script lang="ts" setup>
import { computed, h, nextTick, onBeforeUnmount, onMounted, ref } from "vue";
import type { Editor } from "@tiptap/vue-3";
import { exitSuggestion } from "@tiptap/suggestion";
import { useEditorMenu } from "@nuxt/ui/composables/useEditorMenu";
import { tv } from "@nuxt/ui/utils/tv";
import UIcon from "@nuxt/ui/components/Icon.vue";
import theme from "#build/ui/editor-suggestion-menu";
import { suggestionMatch } from "./highlight";
import {
  hasExactItem,
  menuGroups,
  type SmelSuggestionItem,
  type SuggestionOptions,
} from "./suggestions";

const props = defineProps<
  SuggestionOptions & {
    char: "&" | "$";
    editor: Editor;
    pluginKey: string;
    label: string;
  }
>();
const slots = defineSlots<{
  item?(props: { item: SmelSuggestionItem }): unknown;
}>();
const searchTerm = ref("");
const groups = computed(() => menuGroups(props, searchTerm.value));
const ui = computed(() => tv(theme)({ size: "md" }));
let cleanup: (() => void) | undefined;
let disposed = false;
onMounted(async () => {
  await nextTick();
  const { editor, char, pluginKey } = props;
  if (disposed || editor.isDestroyed) return;
  const menu = useEditorMenu<SmelSuggestionItem>({
    editor,
    char,
    pluginKey,
    ui,
    searchTerm,
    label: computed(() => props.label),
    items: groups,
    ignoreFilter: true,
    limit: Infinity,
    appendTo: () => document.body,
    suggestion: {
      shouldShow: ({ transaction, query, range }): boolean => {
        if (transaction.docChanged || !query) return true;
        // Exact matches reach this point only when longer completions exist.
        if (hasExactItem(props.items, query)) return true;
        if (transaction.getMeta("pointer") || transaction.getMeta("blur"))
          return false;
        // Keyboard navigation may continue typing, but cannot start a new session.
        const previous = menu.plugin.getState(editor.state);
        return previous?.active === true && previous.range.from === range.from;
      },
      findSuggestionMatch: ({ $position }) => {
        const match = suggestionMatch(char, $position);
        if (!match) return null;
        // No session or keyboard interception for an already complete reference.
        return menuGroups(props, match.query).length ? match : null;
      },
    },
    onSelect(instance, range, item) {
      if (item.type || item.disabled || instance.isDestroyed) return;
      const { view } = instance;
      const tr = view.state.tr.insertText(
        char + item.label,
        range.from,
        range.to,
      );
      view.dispatch(tr.setMeta(menu.plugin, { exit: true }));
      view.focus();
    },
    renderItem(item, styles) {
      if (item.disabled)
        return h(
          "span",
          { "aria-disabled": true, class: "opacity-50" },
          item.label,
        );
      if (item.type) return item.label;
      return (
        slots.item?.({ item }) ?? [
          h(UIcon, {
            name:
              item.icon ??
              (char === "&" ? "i-lucide-joystick" : "i-lucide-diamond"),
            class: [
              styles.value.itemLeadingIcon(),
              char === "&" ? "smel-token-input" : "smel-token-state",
            ],
          }),
          h("span", { class: styles.value.itemWrapper() }, [
            h("span", { class: styles.value.itemLabel() }, item.label),
            item.description &&
              h(
                "span",
                { class: styles.value.itemDescription() },
                item.description,
              ),
          ]),
        ]
      );
    },
  });
  editor.registerPlugin(menu.plugin);
  function escape(event: KeyboardEvent) {
    if (event.key !== "Escape" || editor.isDestroyed || !editor.view.hasFocus())
      return;
    const key = menu.plugin.spec.key;
    if (!key || !menu.plugin.getState(editor.state)?.active) return;
    event.preventDefault();
    event.stopPropagation();
    exitSuggestion(editor.view, key);
  }
  window.addEventListener("keydown", escape, true);
  cleanup = () => {
    window.removeEventListener("keydown", escape, true);
    if (!editor.isDestroyed) editor.unregisterPlugin(pluginKey);
    menu.destroy();
  };
});
onBeforeUnmount(() => {
  disposed = true;
  cleanup?.();
});
</script>
