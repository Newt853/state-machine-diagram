<template>
  <div class="size-full">
    <VueFlow fit-view :nodes :edges @nodes-change="handleNodesChange">
      <Background />
      <Controls />
      <template #node-state="props">
        <StateNodeComponent v-bind="props" />
      </template>
      <template #edge-transition="props">
        <TransitionEdgeComponent v-if="props.data" v-bind="props" :data="props.data" />
      </template>
    </VueFlow>
  </div>
</template>

<script lang="ts" setup>
import type { StateNode, TransitionEdge } from "~/types/canvas";

import { Background, Controls, VueFlow, NodeChange } from "@xyflow/vue";
import { computed } from "vue";
import { useStateMachineStore } from "~/store/state-machine";

import StateNodeComponent from "./StateNode.vue";
import TransitionEdgeComponent from "./TransitionEdge.vue";

// States -----------------------------------------------------------------------------------------
const store = useStateMachineStore();

const nodes = computed<StateNode[]>(() =>
  store.states.ref.map(
    (state) =>
      ({
        id: state.id,
        type: "state",
        position: state.position,
        data: state,
      }) satisfies StateNode,
  ),
);

const edges = computed<TransitionEdge[]>(() =>
  store.transitions.ref.map(
    (transition) =>
      ({
        id: transition.id,
        type: "transition",
        source: transition.sourceStateId,
        target: transition.targetStateId,
        targetHandle: transition.sourceStateId,
        data: transition,
      }) satisfies TransitionEdge,
  ),
);

// Methods ----------------------------------------------------------------------------------------

function handleNodesChange(changes: NodeChange<StateNode>[]) {
  for (const change of changes) {
    if (change.type !== "position" || !change.position) continue;

    const x = Math.round(change.position.x);
    const y = Math.round(change.position.y);
    const state = store.states.find(change.id);
    if (!state || (state.position.x === x && state.position.y === y)) continue;

    store.states.update(change.id, { position: { x, y } });
  }
}
</script>
