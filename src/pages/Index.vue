<template>
  <div class="h-screen flex flex-col">
    <div class="grow">
      <USplitter :items="splitterItems" :ui="{ handle: splitterHandleStyle }">
        <template #states><States /></template>
        <template #panel>panel</template>
        <template #inspector>inspector</template>
      </USplitter>
    </div>
  </div>
</template>

<script lang="ts" setup>
import type { SplitterProps } from "@nuxt/ui";

import States from "@/explorer/Index.vue";

const splitterItems: SplitterProps["items"] = [
  { slot: "states", order: 0 },
  { slot: "panel", order: 1 },
  { slot: "inspector", order: 2 },
];

const splitterHandleStyle = [
  `data-[orientation=horizontal]:w-px data-[orientation=vertical]:h-px`,
  `bg-border transition-colors data-[state=hover]:bg-primary data-[state=drag]:bg-primary`,
];
</script>
