<template>
  <g>
    <defs>
      <linearGradient
        :id="gradientId"
        :x1="sourceX"
        :y1="sourceY"
        :x2="targetX"
        :y2="targetY"
        gradientUnits="userSpaceOnUse"
      >
        <stop offset="0%" :stop-color="useStateColors(states.source?.color)" />
        <stop offset="30%" :stop-color="useStateColors()" />
        <stop offset="70%" :stop-color="useStateColors()" />
        <stop
          offset="100%"
          :stop-color="useStateColors(states.source?.color)"
        />
      </linearGradient>
    </defs>

    <BaseEdge
      :id="id"
      :path="path[0]"
      :style="{ stroke: `url(#${gradientId})` }"
      style="stroke-width: 2px"
    />
  </g>
</template>

<script setup lang="ts">
import type { EdgeProps } from "@xyflow/vue";
import type { StateColors, Transition } from "~/types/entities";

import { computed, useId } from "vue";
import { BaseEdge, getBezierPath } from "@xyflow/vue";
import { useStateColors } from "$/state-colors";
import { useStateMachineStore } from "~/store/state-machine";

const props = defineProps<Omit<EdgeProps, "data"> & { data: Transition }>();

const store = useStateMachineStore();

const states = computed(() => ({
  source: store.states.find(props.data.sourceStateId),
  target: store.states.find(props.data.targetStateId),
}));

const path = computed(() =>
  getBezierPath({
    sourceX: props.sourceX,
    sourceY: props.sourceY,
    targetX: props.targetX,
    targetY: props.targetY,
    curvature: 0.5,
  }),
);

const gradientId = `edge-gradient-${useId()}`;
</script>
