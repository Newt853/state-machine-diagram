<template>
  <div class="@container">
    <div
      v-if="store.transitions.ref.length > 0"
      class="size-full-full flex flex-col gap-4"
    >
      <div class="flex gap-2">
        <UInput
          icon="i-lucide-search"
          placeholder="Search Transitions..."
          variant="outline"
          class="grow shrink-0"
          :ui="{ base: 'text-sm' }"
        />
        <UTooltip text="Add Transition" :kbds="['ctrl', 'alt', 't']">
          <UButton
            square
            icon="i-lucide-plus"
            variant="ghost"
            color="neutral"
            size="lg"
          />
        </UTooltip>
      </div>
      <div
        class="grow overflow-y-scroll scrollbar-thin scrollbar-track-transparent"
      >
        <TransitionItem
          v-for="i in transitions"
          :key="i.id"
          v-bind="i"
          :selected="
            i.id === (store.selectedTransitionId ?? transitions[0]?.id)
          "
          @click="store.selectedTransitionId = i.id"
          @edit="store.selectedTransitionId = i.id"
          @click-source="(i) => console.log(i.id)"
          @click-target="(i) => console.log(i.id)"
        />
      </div>
    </div>
    <UEmpty
      v-else
      variant="naked"
      icon="i-lucide-route"
      title="No transitions found"
      description="Drag from one state to another in the diagram to create one."
    />
  </div>
</template>

<script lang="ts" setup>
import type { TransitionsListItem } from "./types.ts";

import { computed } from "vue";
import { useStateMachineStore } from "~/store/state-machine";

import TransitionItem from "./Item.vue";

const store = useStateMachineStore();

const transitions = computed<TransitionsListItem[]>(() =>
  store.transitions.ref.map((transition) => {
    const source = store.states.find(transition.sourceStateId);
    const target = store.states.find(transition.targetStateId);
    if (source === undefined || target === undefined) throw new Error();
    return {
      id: transition.id,
      source,
      target,
      condition: transition.condition,
    };
  }),
);
</script>
