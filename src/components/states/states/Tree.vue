<template>
  <UContextMenu
    v-model:open="isContextMenuOpen"
    :items="contextMenuItems"
    :disabled="props.disabled"
    :content="{ onCloseAutoFocus: returnFocus }"
  >
    <div @contextmenu.capture="guardContextMenu">
      <UTree
        selection-behavior="replace"
        :items="tree.items"
        :get-key="(item) => item.id"
        :disabled="props.disabled"
        :ui="{ linkLeadingIcon: 'size-4' }"
        @contextmenu="handleContextMenu"
        @pointerdown="handlePointerDown"
        @keydown="handleKeyDown"
      />
    </div>
  </UContextMenu>
</template>

<script lang="ts" setup>
import type { TreeItem, ContextMenuItem } from "@nuxt/ui";
import { computed, ref, shallowRef, watch } from "vue";
import { useStateMachineStore } from "~/store/state-machine";
import { State } from "~/types/entities";

type TreeMarker = `state-key-${string}`;
interface StatesTreeItem extends Omit<TreeItem, "children"> {
  id: string;
  children?: StatesTreeItem[];
  options?: ContextMenuItem[];
}
interface ContextTarget {
  element: HTMLElement;
  key: TreeMarker;
  item: StatesTreeItem;
}
interface ContextMenuContext {
  key: TreeMarker;
  opener: HTMLElement;
}

//#region Props ------------------------------------------------------------------------------------------
const props = withDefaults(defineProps<{ disabled?: boolean }>(), {
  disabled: false,
});
//#endregion

// States -----------------------------------------------------------------------------------------
const store = useStateMachineStore();
const context = shallowRef<ContextMenuContext | null>(null);
const isContextMenuOpen = ref(false);

// Computed ---------------------------------------------------------------------------------------
const tree = computed(() => {
  const map = new Map<TreeMarker, StatesTreeItem>();

  function decorateState(state: State): StatesTreeItem {
    const marker = generateMarker(state.id);

    const result: StatesTreeItem = {
      id: state.id,
      label: state.name,
      icon: "i-lucide-diamond",
      defaultExpanded: true,
      disabled: false,
      class: [marker],
      children: store.states.getChildren(state.id).map(decorateState),
      options: [
        [{ label: `selected: ${state.id}` }],
        [
          { label: "New State" },
          { label: "Edit State" },
          { label: "Remove State", color: "error" },
        ],
      ],
    };

    map.set(marker, result);

    return result;
  }

  const rootMarker = generateMarker("root");

  const rootItem: StatesTreeItem = {
    id: "root",
    label: store.machine.ref?.name ?? "Root",
    icon: "i-lucide-diagram-flow-horizontal",
    defaultExpanded: true,
    children: store.states.ref.map(decorateState),
    class: [rootMarker],
    options: [{ label: "New State" }, { label: "Edit Machine" }],
    onSelect: (e: Event) => e.preventDefault(),
  };

  map.set(rootMarker, rootItem);

  return { items: [rootItem], map };
});

const contextMenuItems = computed(() => {
  const key = context.value?.key;

  if (!key) return undefined;

  return tree.value.map.get(key)?.options;
});

// Watches ----------------------------------------------------------------------------------------
watch(tree, () => {
  const key = context.value?.key;

  if (key && !tree.value.map.has(key)) {
    isContextMenuOpen.value = false;
    context.value = null;
  }
});

// Methods ----------------------------------------------------------------------------------------
function generateMarker(id: string): TreeMarker {
  return `state-key-${id}`;
}

function resolveContextTarget(
  target: EventTarget | null,
): ContextTarget | null {
  if (!(target instanceof Element)) return null;

  const element = target.closest<HTMLElement>(`[role="treeitem"]`);
  if (!element) return null;

  const key = [...element.classList].find((className) =>
    tree.value.map.has(className as TreeMarker),
  ) as TreeMarker | undefined;
  if (!key) return null;

  const item = tree.value.map.get(key);
  if (!item || item.disabled) return null;

  return { element, key, item };
}

function handleContextMenu(event: MouseEvent | KeyboardEvent) {
  if (props.disabled) return false;

  const target = resolveContextTarget(event.target);

  if (!target) return false;

  context.value = {
    key: target.key,
    opener: target.element,
  };

  return true;
}

function handlePointerDown(event: PointerEvent) {
  if (event.pointerType === "mouse") return;

  handleContextMenu(event);
}

function handleKeyDown(event: KeyboardEvent) {
  const isContextMenuKey =
    event.key === "ContextMenu" || (event.shiftKey && event.key === "F10");

  if (!isContextMenuKey) return;

  if (!handleContextMenu(event)) return;

  const element = opener.value;
  if (!element) return;

  event.preventDefault();

  const { left, bottom } = element.getBoundingClientRect();

  element.dispatchEvent(
    new MouseEvent("contextmenu", {
      bubbles: true,
      cancelable: true,
      clientX: left,
      clientY: bottom,
    }),
  );
}

function returnFocus(event: Event) {
  const opener = context.value?.opener;

  if (opener?.isConnected && !props.disabled) {
    event.preventDefault();
    opener.focus({ preventScroll: true });
  }

  context.value = null;
}

function guardContextMenu(event: MouseEvent) {
  if (props.disabled || !resolveContextTarget(event.target)) {
    event.preventDefault();
    event.stopPropagation();
  }
}
</script>
