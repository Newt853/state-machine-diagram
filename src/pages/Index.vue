<template>
  <div class="h-screen flex flex-col">
    <div class="grow">
      <USplitter :items="splitterItems" :ui="{ handle: splitterHandleStyle }">
        <template #explorer><Explorer /></template>
        <template #canvas><Canvas /></template>
        <template #inspector><Inspector /></template>
      </USplitter>
    </div>
  </div>
</template>

<script lang="ts" setup>
import type { SplitterProps } from "@nuxt/ui";

import { setupCanvasFlow } from "$/canvas-flow";

import Explorer from "@/explorer/Index.vue";
import Canvas from "@/canvas/Index.vue";
import Inspector from "@/inspector/Index.vue";

setupCanvasFlow();

const splitterItems: SplitterProps["items"] = [
  { slot: "explorer", order: 0 },
  { slot: "canvas", order: 1 },
  { slot: "inspector", order: 2 },
];

const splitterHandleStyle = [
  `data-[orientation=horizontal]:w-px data-[orientation=vertical]:h-px`,
  `bg-border transition-colors data-[state=hover]:bg-primary data-[state=drag]:bg-primary`,
];
</script>
