<template>
  <div
    class="w-40 rounded-md border-2 bg-default shadow-sm transition-colors border-accented"
  >
    <!-- Title -->
    <div class="flex items-center justify-center gap-1 p-4">
      <UIcon
        v-if="data.isInitial"
        name="i-lucide-asterisk"
        class="size-5 shrink-0 text-primary"
        title="Initial state"
      />
      <div class="truncate text-sm font-medium text-highlighted h-5">
        {{ data.name || "Untitled" }}
      </div>
    </div>

    <!-- Input Handles -->
    <UTooltip
      v-for="(state, index) in inputStates"
      :key="id"
      :text="`Input: ${state.name}`"
    >
      <Handle
        type="target"
        :position="Position.Top"
        class="size-3! border-0! bg-transparent!"
        :style="{
          borderColor: useStateColors(state.color),
          left: `calc(50% + ${(index - (inputStates.length - 1) / 2) * 20}px)`,
        }"
        :id="state.id"
      >
        <InputHandleIcon :color="state.color" />
      </Handle>
    </UTooltip>

    <!-- Output Handle -->
    <UTooltip text="Output">
      <Handle
        type="source"
        class="size-3! rounded-full! border-2! bg-default! hover:size-5! transition-all!"
        :position="Position.Bottom"
        :style="{ borderColor: useStateColors(data.color) }"
      />
    </UTooltip>
  </div>
</template>

<script lang="ts" setup>
import type { NodeProps } from "@xyflow/vue";

import { Handle, Position, useVueFlow } from "@xyflow/vue";
import { useStateColors } from "$/state-colors";
import { State } from "~/types/entities";
import { computed, watch, nextTick } from "vue";
import { useStateMachineStore } from "~/store/state-machine";

import InputHandleIcon from "./InputHandleIcon.vue";

const props = defineProps<NodeProps & { data: State }>();

const store = useStateMachineStore();
const flow = useVueFlow();

const inputStates = computed(() => {
  const transitions = store.transitions.findAll({
    targetStateId: props.data.id,
  });
  return transitions
    .map((transition) => store.states.find(transition.sourceStateId))
    .filter((state) => state !== undefined);
});

watch(
  inputStates,
  async () => {
    await nextTick();
    flow.updateNodeInternals(props.id);
  },
  { immediate: true },
);
</script>
