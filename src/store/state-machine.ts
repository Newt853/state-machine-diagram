import type { StateMachine, State, Transition } from "~/types/entities";

import { defineStore } from "pinia";
import { ref, computed } from "vue";
import { CURRENT_SCHEMA_VERSION } from "~/schema/registery";
import { migrateMachine } from "~/services/migrations/index";

export const useStateMachineStore = defineStore("state-machine", () => {
  // State ----------------------------------------------------------------------------------------
  const machine = ref<StateMachine | null>(null);
  const filePath = ref<string | null>(null);
  const selectedTransitionId = ref<string>();
  const isDirty = ref(false);

  // Getters --------------------------------------------------------------------------------------
  const states = computed(() => machine.value?.states ?? []);
  const transitions = computed(() => machine.value?.transitions ?? []);

  // Machine --------------------------------------------------------------------------------------
  const machineErrors = {
    MACHINE_NOT_LOADED: `No state machine is currently loaded.`,
  };

  const machineActions = {
    load(data: StateMachine, path?: string) {
      selectedTransitionId.value = undefined;
      machine.value = migrateMachine(structuredClone(data));
      filePath.value = path ?? null;
      isDirty.value = false;
    },

    new(name: string) {
      selectedTransitionId.value = undefined;
      machine.value = {
        id: crypto.randomUUID(),
        name,
        schemaVersion: CURRENT_SCHEMA_VERSION,
        states: [],
        transitions: [],
      };
      filePath.value = null;
      isDirty.value = true;
    },

    update(
      props: Partial<
        Omit<StateMachine, "states" | "transitions" | "schemaVersion" | "id">
      >,
    ) {
      if (!machine.value) throw new Error(machineErrors.MACHINE_NOT_LOADED);
      Object.assign(machine.value, props);
      machineActions.makeDirty();
    },

    makeDirty() {
      isDirty.value = true;
    },

    markSaved(path?: string) {
      if (path !== undefined) filePath.value = path;
      isDirty.value = false;
    },

    close() {
      selectedTransitionId.value = undefined;
      machine.value = null;
      filePath.value = null;
      isDirty.value = false;
    },
  };

  // States ---------------------------------------------------------------------------------------
  const stateErrors = {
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

  function requireState(id: string): State {
    const state = stateActions.find(id);
    if (!state) throw new Error(stateErrors.STATE_NOT_FOUND(id));
    return state;
  }

  const stateActions = {
    find(id: string): State | undefined {
      if (!machine.value) throw new Error(machineErrors.MACHINE_NOT_LOADED);

      return states.value.find((state) => state.id === id);
    },

    isTopLevel(id: string): boolean {
      if (!machine.value) throw new Error(machineErrors.MACHINE_NOT_LOADED);

      const state = requireState(id);
      return state.parentId === machine.value.id;
    },

    getDescendants(id: string): State[] {
      if (!machine.value) throw new Error(machineErrors.MACHINE_NOT_LOADED);

      const result: State[] = [];
      const state = requireState(id);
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
      if (!machine.value) throw new Error(machineErrors.MACHINE_NOT_LOADED);

      return stateActions
        .getDescendants(ancestorId)
        .some((i) => i.id === checkId);
    },

    getChildren(id: string): State[] {
      if (!machine.value) throw new Error(machineErrors.MACHINE_NOT_LOADED);

      return states.value.filter((i) => i.parentId === id);
    },

    hasChild(parentId: string, checkId: string): boolean {
      if (!machine.value) throw new Error(machineErrors.MACHINE_NOT_LOADED);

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
      if (!machine.value) throw new Error(machineErrors.MACHINE_NOT_LOADED);

      const state: State = {
        id: props.id ?? crypto.randomUUID(),
        name: props.name,
        position: props.position ?? { x: 0, y: 0 },
        isInitial: props.isInitial ?? false,
        parentId: props.parentId ?? machine.value.id,
        description: props.description,
        color: props.color ?? undefined,
      };

      if (!state.id.trim()) throw new Error(stateErrors.STATE_ID_EMPTY);

      if (state.id === machine.value.id)
        throw new Error(stateErrors.STATE_ID_RESERVED(state.id));

      if (stateActions.find(state.id))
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
      machineActions.makeDirty();
      return state;
    },

    update(id: string, props: Partial<Omit<State, "id">>): State {
      if (!machine.value) throw new Error(machineErrors.MACHINE_NOT_LOADED);

      const state = requireState(id);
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
      machineActions.makeDirty();
      return state;
    },

    remove(id: string): State {
      if (!machine.value) throw new Error(machineErrors.MACHINE_NOT_LOADED);

      const state = requireState(id);
      const removeIds = new Set([
        state.id,
        ...stateActions.getDescendants(state.id).map((i) => i.id),
      ]);

      machine.value.states = states.value.filter((i) => !removeIds.has(i.id));
      machine.value.transitions = transitions.value.filter(
        (i) =>
          !removeIds.has(i.sourceStateId) && !removeIds.has(i.targetStateId),
      );

      machineActions.makeDirty();
      return state;
    },
  };

  // Transitions ----------------------------------------------------------------------------------
  type TransitionQuery = Partial<
    Pick<Transition, "id" | "sourceStateId" | "targetStateId">
  > & {
    OR?: TransitionQuery[];
    NOT?: TransitionQuery;
  };

  const transitionErrors = {
    TRANSITION_NOT_FOUND: (id: string) => `Transition "${id}" does not exist.`,
    TRANSITION_ALREADY_EXISTS: (id: string) =>
      `A transition with ID "${id}" already exists.`,
    TRANSITION_ID_EMPTY: `Transition ID cannot be empty.`,
    SOURCE_STATE_NOT_FOUND: (id: string) =>
      `Source state "${id}" does not exist.`,
    TARGET_STATE_NOT_FOUND: (id: string) =>
      `Target state "${id}" does not exist.`,
    TRANSITION_SOURCE_EQUALS_TARGET: `Source and target states cannot be the same.`,
  };

  function matchesTransition(
    transition: Transition,
    query: TransitionQuery,
  ): boolean {
    const { id, sourceStateId, targetStateId, OR, NOT } = query;

    const matchesFields =
      (id === undefined || transition.id === id) &&
      (sourceStateId === undefined ||
        transition.sourceStateId === sourceStateId) &&
      (targetStateId === undefined ||
        transition.targetStateId === targetStateId);

    const matchesOr =
      OR === undefined ||
      OR.some((condition) => matchesTransition(transition, condition));

    const matchesNot = NOT === undefined || !matchesTransition(transition, NOT);

    return matchesFields && matchesOr && matchesNot;
  }

  function requireTransition(id: string): Transition {
    const transition = transitionActions.find({ id });
    if (!transition) throw new Error(transitionErrors.TRANSITION_NOT_FOUND(id));
    return transition;
  }

  const transitionActions = {
    find(query: TransitionQuery): Transition | undefined {
      if (!machine.value) throw new Error(machineErrors.MACHINE_NOT_LOADED);

      return transitions.value.find((transition) =>
        matchesTransition(transition, query),
      );
    },

    findAll(query: TransitionQuery): Transition[] {
      if (!machine.value) throw new Error(machineErrors.MACHINE_NOT_LOADED);

      return transitions.value.filter((transition) =>
        matchesTransition(transition, query),
      );
    },

    add(props: Omit<Transition, "id"> & { id?: string }): Transition {
      if (!machine.value) throw new Error(machineErrors.MACHINE_NOT_LOADED);

      const transition: Transition = {
        ...props,
        id: props.id ?? crypto.randomUUID(),
      };

      if (!transition.id.trim())
        throw new Error(transitionErrors.TRANSITION_ID_EMPTY);

      if (transitionActions.find({ id: transition.id }))
        throw new Error(
          transitionErrors.TRANSITION_ALREADY_EXISTS(transition.id),
        );

      if (!stateActions.find(transition.sourceStateId))
        throw new Error(
          transitionErrors.SOURCE_STATE_NOT_FOUND(transition.sourceStateId),
        );

      if (!stateActions.find(transition.targetStateId))
        throw new Error(
          transitionErrors.TARGET_STATE_NOT_FOUND(transition.targetStateId),
        );

      if (transition.sourceStateId === transition.targetStateId)
        throw new Error(transitionErrors.TRANSITION_SOURCE_EQUALS_TARGET);

      machine.value.transitions.push(transition);
      machineActions.makeDirty();

      return transition;
    },

    update(id: string, props: Partial<Omit<Transition, "id">>): Transition {
      if (!machine.value) throw new Error(machineErrors.MACHINE_NOT_LOADED);

      const transition = requireTransition(id);
      const nextSourceStateId = props.sourceStateId ?? transition.sourceStateId;
      const nextTargetStateId = props.targetStateId ?? transition.targetStateId;

      if (!stateActions.find(nextSourceStateId))
        throw new Error(
          transitionErrors.SOURCE_STATE_NOT_FOUND(nextSourceStateId),
        );

      if (!stateActions.find(nextTargetStateId))
        throw new Error(
          transitionErrors.TARGET_STATE_NOT_FOUND(nextTargetStateId),
        );

      if (nextSourceStateId === nextTargetStateId)
        throw new Error(transitionErrors.TRANSITION_SOURCE_EQUALS_TARGET);

      Object.assign(transition, props);
      machineActions.makeDirty();
      return transition;
    },

    remove(id: string): Transition {
      if (!machine.value) throw new Error(machineErrors.MACHINE_NOT_LOADED);

      const transition = requireTransition(id);

      machine.value.transitions = transitions.value.filter(
        (i) => i.id !== transition.id,
      );
      machineActions.makeDirty();
      return transition;
    },
  };

  return {
    selectedTransitionId,
    machine: { ...machineActions, ref: machine, filePath, isDirty },
    states: { ...stateActions, ref: states },
    transitions: { ...transitionActions, ref: transitions },
  };
});
