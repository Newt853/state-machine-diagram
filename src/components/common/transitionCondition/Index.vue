<template>
  <UEditor v-slot="{ editor }" content-type="markdown">
    <StatesMenu :editor />
  </UEditor>
</template>

<script lang="ts" setup>
import StatesMenu from "./States.vue";
</script>
