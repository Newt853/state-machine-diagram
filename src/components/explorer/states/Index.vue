<template>
  <div class="*:size-full">
    <div v-if="states.length > 0">
      <Tree />
    </div>
    <div v-else class="flex items-center justify-center">
      <UEmpty
        variant="naked"
        icon="i-lucide-diamond-plus"
        title="No states found"
        description="It looks like you haven't added any states. Create one to get started."
        :actions="[
          {
            icon: 'i-lucide-plus',
            label: 'Create new',
          },
        ]"
      />
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref } from "vue";

import Tree from "./Tree.vue";

const states = ref(["s"]);
</script>
