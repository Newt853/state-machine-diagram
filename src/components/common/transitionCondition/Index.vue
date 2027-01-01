<template>
  <section class="mt-6 space-y-2">
    <h2 class="text-sm font-medium text-highlighted">Condition</h2>
    <SmelEditor
      v-model="condition"
      :inputs="{ items: inputs }"
      :states="{ items: states }"
    />
    <p class="text-xs text-muted leading-5">
      <kbd class="smel-token-input">&amp;</kbd> Input ·
      <kbd class="smel-token-state">$</kbd> State ·
      <kbd class="smel-token-property">` `</kbd> Property
    </p>
  </section>
  <section class="mt-6 border-t border-default pt-4">
    <h2 class="mb-3 text-sm font-medium text-highlighted">Preview</h2>
    <div data-testid="preview" class="text-sm leading-7 text-default">
      <SmelRenderer :content="condition" />
    </div>
  </section>
</template>
<script setup lang="ts">
import { computed } from "vue";
import { useStateMachineStore } from "~/store/state-machine";
import { SmelEditor, SmelRenderer, tokenize } from "~/smel";
import type { Transition } from "~/types/entities";

const props = defineProps<{ transition: Transition }>();
const store = useStateMachineStore();
const condition = computed({
  get: () => props.transition.condition,
  set: (condition) =>
    store.transitions.update(props.transition.id, { condition }),
});
const states = computed(() =>
  store.states.ref.map((s) => ({ label: s.name, description: s.description })),
);
const inputs = computed(() => {
  const names = new Set(["jump", "move", "attack"]);
  for (const t of store.transitions.ref) {
    if (t.id === props.transition.id) continue;
    for (const token of tokenize(t.condition))
      if (token.type === "input") names.add(token.value);
  }
  return Array.from(names, (label) => ({ label }));
});
</script>
