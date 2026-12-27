<template>
  <div class="flex flex-row-reverse items-center gap-1 *:shrink-0 *:size-5">
    <div>
      <UTooltip
        v-if="item.id !== 'root' && item.children && item.children.length > 0"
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
        <UIcon name="i-lucide-asterisk" class="text-primary size-full" />
      </UTooltip>
    </div>
  </div>
</template>

<script lang="ts" setup>
import type { StatesTreeItem } from "./types";

const props = defineProps<{
  item: StatesTreeItem;
  expanded: boolean;
  selected: boolean;
}>();
</script>
