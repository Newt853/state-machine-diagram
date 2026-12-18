import type { StateMachine, State, Transition } from "~/types/entities";

import { defineStore } from "pinia";
import { ref, computed } from "vue";
import { createStateMachine as createEmptyStateMachine } from "~/factories/state-machine";
import {
  createTransition as createEmptyTransition,
  type CreateTransitionProps,
} from "~/factories/transition";

export const useStateMachineStore = defineStore("state-machine", () => {
  // State ----------------------------------------------------------------------------------------
  const machine = ref<StateMachine | null>(null);
  const filePath = ref<string | null>(null);
  const isDirty = ref(false);

  // Getters --------------------------------------------------------------------------------------
  const states = computed(() => machine.value?.states ?? []);
  const transitions = computed(() => machine.value?.transitions ?? []);

  // Machine --------------------------------------------------------------------------------------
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
    props: Partial<
      Omit<StateMachine, "states" | "transitions" | "schemaVersion" | "id">
    >,
  ) {
    if (!machine.value) return;
    Object.assign(machine.value, props);
    markDirty();
  }

  // States ---------------------------------------------------------------------------------------
  const stateErrors = {
    MACHINE_NOT_LOADED: `No state machine is currently loaded.`,
    STATE_NOT_FOUND: (id: string) => `State "${id}" does not exist.`,
    PARENT_NOT_FOUND: (id: string) => `Parent state "${id}" does not exist.`,
    STATE_ALREADY_EXISTS: (id: string) =>
      `A state with ID "${id}" already exists.`,
    STATE_ID_RESERVED: (id: string) =>
      `State ID "${id}" is reserved for the state machine.`,
    STATE_ID_EMPTY: `State ID cannot be empty.`,
    STATE_CANNOT_BE_OWN_PARENT: `A state cannot be its own parent.`,
    STATE_PARENT_CANNOT_BE_DESCENDANT: `A state cannot be moved inside one of its descendants.`,
  };

  function getStateById(id: string): State {
    const state = stateActions.find(id);
    if (!state) throw new Error(stateErrors.STATE_NOT_FOUND(id));
    return state;
  }

  const stateActions = {
    find(id: string): State | undefined {
      if (!machine.value) throw new Error(stateErrors.MACHINE_NOT_LOADED);
      return states.value.find((state) => state.id === id);
    },

    isTopLevel(id: string): boolean {
      if (!machine.value) throw new Error(stateErrors.MACHINE_NOT_LOADED);

      const state = getStateById(id);
      return state.parentId === machine.value.id;
    },

    getDescendants(id: string): State[] {
      if (!machine.value) throw new Error(stateErrors.MACHINE_NOT_LOADED);

      const result: State[] = [];
      const state = getStateById(id);
      const visited = new Set<string>([state.id]);
      const stack = [state.id];

      while (stack.length) {
        const currentId = stack.pop();
        for (const child of states.value) {
          if (child.parentId !== currentId) continue;
          if (visited.has(child.id)) continue;

          result.push(child);
          visited.add(child.id);
          stack.push(child.id);
        }
      }

      return result;
    },

    hasDescendant(ancestorId: string, checkId: string): boolean {
      if (!machine.value) throw new Error(stateErrors.MACHINE_NOT_LOADED);

      return stateActions
        .getDescendants(ancestorId)
        .some((i) => i.id === checkId);
    },

    getChildren(id: string): State[] {
      if (!machine.value) throw new Error(stateErrors.MACHINE_NOT_LOADED);

      return states.value.filter((i) => i.parentId === id);
    },

    hasChild(parentId: string, checkId: string): boolean {
      if (!machine.value) throw new Error(stateErrors.MACHINE_NOT_LOADED);

      return states.value.some(
        (i) => i.id === checkId && i.parentId === parentId,
      );
    },

    add(
      props: Omit<State, "id" | "position" | "isInitial" | "parentId"> & {
        id?: string;
        position?: State["position"];
        isInitial?: boolean;
        parentId?: string;
      },
    ): State {
      if (!machine.value) throw new Error(stateErrors.MACHINE_NOT_LOADED);

      const state: State = {
        id: props.id ?? crypto.randomUUID(),
        name: props.name,
        position: props.position ?? { x: 0, y: 0 },
        isInitial: props.isInitial ?? false,
        parentId: props.parentId ?? machine.value.id,
        description: props.description,
      };

      if (state.id === machine.value.id)
        throw new Error(stateErrors.STATE_ID_RESERVED(state.id));
      else if (stateActions.find(state.id))
        throw new Error(stateErrors.STATE_ALREADY_EXISTS(state.id));

      if (state.parentId !== machine.value.id) {
        if (state.parentId === state.id)
          throw new Error(stateErrors.STATE_CANNOT_BE_OWN_PARENT);
        if (!stateActions.find(state.parentId))
          throw new Error(stateErrors.PARENT_NOT_FOUND(state.parentId));
      }

      if (state.isInitial)
        stateActions
          .getChildren(state.parentId)
          .forEach((i) => (i.isInitial = false));

      machine.value.states.push(state);
      markDirty();
      return state;
    },

    update(id: string, props: Partial<Omit<State, "id">>): State {
      if (!machine.value) throw new Error(stateErrors.MACHINE_NOT_LOADED);

      const state = getStateById(id);
      const nextParentId = props.parentId ?? state.parentId;
      const nextIsInitial = props.isInitial ?? state.isInitial;
      const parentChanged = nextParentId !== state.parentId;

      if (parentChanged && props.parentId !== machine.value.id) {
        if (nextParentId === state.id)
          throw new Error(stateErrors.STATE_CANNOT_BE_OWN_PARENT);
        if (!stateActions.find(nextParentId))
          throw new Error(stateErrors.PARENT_NOT_FOUND(nextParentId));
        if (stateActions.hasDescendant(state.id, nextParentId))
          throw new Error(stateErrors.STATE_PARENT_CANNOT_BE_DESCENDANT);
      }

      if (nextIsInitial && (parentChanged || props.isInitial === true))
        stateActions
          .getChildren(nextParentId)
          .filter((i) => i.id !== state.id)
          .forEach((i) => (i.isInitial = false));

      Object.assign(state, props);
      markDirty();
      return state;
    },

    remove(id: string): State {
      if (!machine.value) throw new Error(stateErrors.MACHINE_NOT_LOADED);

      const state = getStateById(id);
      const removeIds = new Set([
        state.id,
        ...stateActions.getDescendants(state.id).map((i) => i.id),
      ]);

      machine.value.states = states.value.filter((i) => !removeIds.has(i.id));
      machine.value.transitions = transitions.value.filter(
        (i) =>
          !removeIds.has(i.sourceStateId) && !removeIds.has(i.targetStateId),
      );

      markDirty();
      return state;
    },
  };

  // Transitions ----------------------------------------------------------------------------------
  function addTransition(props: CreateTransitionProps) {
    if (!machine.value) return;
    const transition = createEmptyTransition(props);
    machine.value.transitions.push(transition);
    markDirty();
  }

  function updateTransition(
    id: string,
    props: Partial<Omit<Transition, "id">>,
  ) {
    const transition = transitions.value.find((item) => item.id === id);
    if (!transition) return;
    Object.assign(transition, props);
    markDirty();
  }

  function removeTransition(id: string) {
    if (!machine.value) return;
    const exists = machine.value.transitions.some(
      (transition) => transition.id === id,
    );
    if (!exists) return;
    machine.value.transitions = machine.value.transitions.filter(
      (transition) => transition.id !== id,
    );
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

    transitions,

    loadStateMachine,
    newStateMachine,
    updateStateMachine,

    statesList: states,
    states: stateActions,

    addTransition,
    updateTransition,
    removeTransition,

    markSaved,
    closeMachine,
  };
});
