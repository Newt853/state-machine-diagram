<template>
  <UApp>
    <RouterView />
  </UApp>
</template>

<script lang="ts" setup>
import { useStateMachineStore } from "~/store/state-machine";
import { mockStateMachine } from "~/mocks/state-machine";

const store = useStateMachineStore();
store.machine.load(mockStateMachine);
</script>
