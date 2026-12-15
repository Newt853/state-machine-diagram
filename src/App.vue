<template>
  <UApp>
    <RouterView />
  </UApp>
</template>

<script lang="ts" setup>
import { useStateMachineStore } from "~/store/state-machine";
import { mockStateMachine } from "~/mocks/state-machine";

const stateMachineStore = useStateMachineStore();
stateMachineStore.loadStateMachine(mockStateMachine);
</script>
