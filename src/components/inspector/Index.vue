<template>
  <aside class="p-4 size-full min-w-72 overflow-y-auto" aria-label="Inspector">
    <div
      class="flex items-center gap-2 text-sm font-semibold text-highlighted mb-5"
    >
      <UIcon name="i-lucide-sliders-horizontal" /> Inspector
    </div>
    <template v-if="current">
      <USelect
        v-model="selected"
        :items="choices"
        class="w-full"
        aria-label="Transition"
        icon="i-lucide-route"
      />
      <TransitionCondition :key="current.id" :transition="current" />
    </template>
    <UEmpty
      v-else
      variant="naked"
      title="No transitions"
      icon="i-lucide-route"
    />
  </aside>
</template>
<script setup lang="ts">
import { computed } from "vue";
import { useStateMachineStore } from "~/store/state-machine";
import TransitionCondition from "@/common/transitionCondition/Index.vue";

const store = useStateMachineStore();
const current = computed(
  () =>
    store.transitions.find({ id: store.selectedTransitionId }) ??
    store.transitions.ref[0],
);
const selected = computed({
  get: () => current.value?.id,
  set: (id) => {
    store.selectedTransitionId = id;
  },
});
const choices = computed(() =>
  store.transitions.ref.map((t) => ({
    value: t.id,
    label:
      store.states.find(t.sourceStateId)?.name +
      " → " +
      store.states.find(t.targetStateId)?.name,
  })),
);
</script>
