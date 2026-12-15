import type { StateMachine, State, Transition } from "~/types/entities";

import { defineStore } from "pinia";
import { ref, computed } from "vue";
import { createStateMachine as createEmptyStateMachine } from "~/factories/state-machine";
import {
  createState as createEmptyState,
  type CreateStateProps,
} from "~/factories/state";
import {
  createTransition as createEmptyTransition,
  type CreateTransitionProps,
} from "~/factories/transition";

export const useStateMachineStore = defineStore("state-machine", () => {
  // State ----------------------------------------------------
  const machine = ref<StateMachine | null>(null);
  const filePath = ref<string | null>(null);
  const isDirty = ref(false);

  // Getters --------------------------------------------------
  const states = computed(() => machine.value?.states ?? []);
  const transitions = computed(() => machine.value?.transitions ?? []);

  const initialState = computed(
    () =>
      states.value.find(
        (state) => state.id === machine.value?.initialStateId,
      ) ?? null,
  );

  // Actions --------------------------------------------------
  function loadStateMachine(data: StateMachine, path?: string) {
    machine.value = structuredClone(data);
    filePath.value = path ?? null;
    isDirty.value = false;
  }

  function newStateMachine(name: string) {
    machine.value = createEmptyStateMachine({ name });
    filePath.value = null;
    isDirty.value = true;
  }

  function updateStateMachine(
    updates: Partial<Omit<StateMachine, "states" | "transitions">>,
  ) {
    if (!machine.value) return;
    Object.assign(machine.value, updates);
    markDirty();
  }

  function addState(props: CreateStateProps) {
    if (!machine.value) return;
    const state = createEmptyState(props);
    machine.value.states.push(state);
    if (!machine.value.initialStateId) setInitialState(state.id);
    markDirty();
  }

  function updateState(id: string, updates: Partial<State>) {
    const state = states.value.find((item) => item.id === id);
    if (!state) return;
    Object.assign(state, updates);
    markDirty();
  }

  function removeState(id: string) {
    if (!machine.value) return;
    machine.value.states = machine.value.states.filter(
      (state) => state.id !== id,
    );
    machine.value.transitions = machine.value.transitions.filter(
      (transition) =>
        transition.sourceStateId !== id && transition.targetStateId !== id,
    );
    if (machine.value.initialStateId === id) setInitialState(null);
    markDirty();
  }

  function addTransition(props: CreateTransitionProps) {
    if (!machine.value) return;
    const transition = createEmptyTransition(props);
    machine.value.transitions.push(transition);
    markDirty();
  }

  function updateTransition(id: string, updates: Partial<Transition>) {
    const transition = transitions.value.find((item) => item.id === id);
    if (!transition) return;
    Object.assign(transition, updates);
    markDirty();
  }

  function removeTransition(id: string) {
    if (!machine.value) return;
    machine.value.transitions = machine.value.transitions.filter(
      (transition) => transition.id !== id,
    );
    markDirty();
  }

  function setInitialState(id: string | null) {
    if (!machine.value) return;
    if (id !== null && !states.value.some((s) => s.id === id)) return;
    machine.value.initialStateId = id;
    markDirty();
  }

  function markDirty() {
    isDirty.value = true;
  }

  function markSaved(path?: string) {
    if (path !== undefined) filePath.value = path;
    isDirty.value = false;
  }

  function closeMachine() {
    machine.value = null;
    filePath.value = null;
    isDirty.value = false;
  }

  return {
    machine,
    filePath,
    isDirty,

    states,
    transitions,
    initialState,

    loadStateMachine,
    newStateMachine,
    updateStateMachine,

    addState,
    updateState,
    removeState,

    addTransition,
    updateTransition,
    removeTransition,

    setInitialState,
    markSaved,
    closeMachine,
  };
});
