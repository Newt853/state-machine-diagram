<template>
  <UTooltip :text="condition">
    <div class="shrink-0 grow flex items-center ml-4">
      <span class="text-dimmed truncate text-left @max-xs:hidden">
        <SmelRenderer :content="condition ?? ''" />
      </span>
      <UIcon name="i-lucide-question-mark" class="size-4 shrink-0 @xs:hidden" />
    </div>
  </UTooltip>
</template>

<script lang="ts" setup>
import SmelRenderer from "~/smel/SmelRenderer.vue";
defineProps<{ condition?: string }>();
</script>
