<template>
  <UContextMenu
    v-model:open="isContextMenuOpen"
    :items="contextMenuItems"
    :disabled="props.disabled"
    :content="{ onCloseAutoFocus: returnFocus }"
    :ui="{ itemLeadingIcon: 'size-4' }"
  >
    <div @contextmenu.capture="guardContextMenu">
      <UTree
        selection-behavior="replace"
        :items="tree.items"
        :get-key="(item) => item.id"
        :disabled="props.disabled"
        @contextmenu="handleContextMenu"
        @pointerdown="handlePointerDown"
        @keydown="handleKeyDown"
      >
        <template #item-trailing="{ item, expanded, selected }">
          <div
            class="flex flex-row-reverse items-center gap-1 *:shrink-0 *:size-5"
          >
            <div>
              <UTooltip
                v-if="
                  item.id !== 'root' &&
                  item.children &&
                  item.children.length > 0
                "
                :text="expanded ? 'Collapse' : 'Expand'"
              >
                <UIcon
                  name="i-lucide-chevron-down"
                  class="size-full transition-all outline-none group-hover:text-default"
                  :class="[
                    expanded ? 'rotate-180' : '',
                    selected ? 'text-default' : `text-default/50`,
                  ]"
                />
              </UTooltip>
            </div>
            <div>
              <UTooltip v-if="item.isInitial" text="Initial State">
                <UIcon
                  name="i-lucide-asterisk"
                  class="text-primary size-full"
                />
              </UTooltip>
            </div>
          </div>
        </template>

        <template #item-leading="{ item }">
          <div class="flex items-center gap-1">
            <UTooltip :text="item.id === 'root' ? 'Machine' : 'State'">
              <UIcon v-if="item.icon" :name="item.icon" class="size-4" />
            </UTooltip>
          </div>
        </template>
      </UTree>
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
  isInitial: boolean;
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

// Props ------------------------------------------------------------------------------------------
const props = withDefaults(defineProps<{ disabled?: boolean }>(), {
  disabled: false,
});

// States -----------------------------------------------------------------------------------------
const store = useStateMachineStore();
const context = shallowRef<ContextMenuContext | null>(null);
const isContextMenuOpen = ref(false);

// Computed ---------------------------------------------------------------------------------------
const tree = computed(() => {
  const map = new Map<TreeMarker, StatesTreeItem>();

  function decorateState(state: State): StatesTreeItem {
    const marker = generateMarker(state.id);

    const options: (ContextMenuItem | null)[] = [
      { label: "Add State", icon: "i-lucide-diamond-plus" },
      state.isInitial
        ? null
        : { label: "Set as Initial", icon: "i-lucide-asterisk" },
      { label: "Edit State", icon: "i-lucide-pencil" },
      { label: "Remove State", icon: "i-lucide-trash", color: "error" },
    ];

    const result: StatesTreeItem = {
      id: state.id,
      label: state.name,
      icon: "i-lucide-diamond",
      defaultExpanded: true,
      disabled: false,
      class: [marker],
      children: store.states.getChildren(state.id).map(decorateState),
      isInitial: state.isInitial,
      options: options.filter((i) => i !== null),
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
    children: store.states.ref
      .filter((i) => store.states.isTopLevel(i.id))
      .map(decorateState),
    isInitial: false,
    class: [rootMarker],
    options: [
      { label: "Add State", icon: "i-lucide-diamond-plus" },
      { label: "Edit Machine", icon: "i-lucide-pencil" },
    ],
    onSelect: (e: Event) => e.preventDefault(),
    onToggle: (e: Event) => e.preventDefault(),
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
