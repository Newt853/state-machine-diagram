<template>
  <div class="p-4 size-full min-w-72 flex flex-col gap-4">
    <div class="shrink-0 flex items-center justify-center">
      <UTabs :items="tabsItems" :content="false" />
    </div>
    <div class="grow *:size-full">
      <States />
    </div>
  </div>
</template>

<script lang="ts" setup>
import type { TabsProps } from "@nuxt/ui";

import States from "./states/Index.vue";

const tabsItems: TabsProps["items"] = [
  { label: "States", icon: "i-lucide-diamond" },
  { label: "Transitions", icon: "i-lucide-route-arrow-right" },
];
</script>
