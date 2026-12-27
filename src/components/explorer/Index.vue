<template>
  <div class="p-4 size-full min-w-72">
    <UTabs :items="tabsItems" :ui="{ list: 'w-auto' }" class="size-full">
      <template #states><States /></template>
      <template #transitions><Transitions /></template>
    </UTabs>
  </div>
</template>

<script lang="ts" setup>
import type { TabsProps } from "@nuxt/ui";

import States from "./states/Index.vue";
import Transitions from "./transitions/Index.vue";

const tabsItems: TabsProps["items"] = [
  {
    label: "States",
    icon: "i-lucide-diamond",
    slot: "states",
  },
  {
    label: "Transitions",
    icon: "i-lucide-route-arrow-right",
    slot: "transitions",
  },
];
</script>
