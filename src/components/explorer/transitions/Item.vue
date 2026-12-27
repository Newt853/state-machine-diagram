<template>
  <UContextMenu :items="options">
    <UButton
      block
      color="neutral"
      variant="ghost"
      icon="i-lucide-route-arrow-right"
      class="justify-start gap-3 group"
      :ui="{ leadingIcon: 'size-4' }"
      @click="handleClick"
    >
      <div
        class="grid grid-rows-1 grid-cols-[minmax(0,96px)_auto_minmax(0,96px)_minmax(32px,3fr)] grow"
      >
        <UTooltip :text="getStateTooltipText(source.name)">
          <span class="state" data-action="source">{{ source.name }}</span>
        </UTooltip>
        <UIcon
          name="i-lucide-arrow-right"
          class="size-4 opacity-50 shrink-0 mx-1 place-self-center"
        />
        <UTooltip :text="getStateTooltipText(target.name)">
          <span class="state" data-action="target">{{ target.name }}</span>
        </UTooltip>
        <UTooltip :text="condition">
          <div class="shrink-0 grow flex items-center pl-4">
            <span class="text-dimmed truncate text-left @max-xs:hidden">
              {{ condition }}
            </span>
            <UIcon
              name="i-lucide-question-mark"
              class="size-4 shrink-0 @xs:hidden"
            />
          </div>
        </UTooltip>
      </div>
    </UButton>
  </UContextMenu>
</template>

<script lang="ts" setup>
import type { TransitionsListItem } from "./types";

import { ContextMenuItem } from "@nuxt/ui";

const props = withDefaults(
  defineProps<TransitionsListItem & { selected?: boolean }>(),
  { selected: false },
);
const emit = defineEmits<{
  click: [event: MouseEvent];
  clickSource: [state: TransitionsListItem["source"]];
  clickTarget: [state: TransitionsListItem["target"]];
}>();

const options: ContextMenuItem[] = [
  { label: "Edit Transition", icon: "i-lucide-pencil" },
  { label: "Remove Transition", icon: "i-lucide-trash", color: "error" },
];

function getStateTooltipText(stateName: string): string {
  return `Go to "${stateName}" State`;
}

function handleClick(event: MouseEvent) {
  const target = event.target as HTMLElement;
  const stateElement = target.closest<HTMLElement>(".state[data-action]");
  if (stateElement) {
    const action = stateElement.dataset.action;
    if (action === "source") emit("clickSource", props.source);
    else if (action === "target") emit("clickTarget", props.target);
    return;
  }
  emit("click", event);
}
</script>

<style scoped>
@reference "&/styles/main.css";
.state {
  @apply truncate text-left border border-default group-hover:border-accented rounded-sm px-2 py-0.5 hover:bg-accented transition-colors;
}
</style>
