import type { StateMachine } from "~/types/entities";
import { CURRENT_SCHEMA_VERSION } from "~/schema/registery";

export const mockStateMachine: StateMachine = {
  id: "machine-player-controller",
  name: "Player Controller",
  schemaVersion: CURRENT_SCHEMA_VERSION,
  states: [
    {
      id: "state-idle",
      name: "Idle",
      position: { x: 100, y: 100 },
      description: "Player is standing still.",
      isInitial: true,
      parentId: "machine-player-controller",
    },
    {
      id: "state-running",
      name: "Running",
      position: { x: 400, y: 100 },
      description: "Player is moving.",
      isInitial: false,
      parentId: "machine-player-controller",
    },
    {
      id: "state-jumping",
      name: "Jumping",
      position: { x: 400, y: 300 },
      description: "Player is jumping.",
      isInitial: false,
      parentId: "machine-player-controller",
    },
    {
      id: "state-dead",
      name: "Dead",
      position: { x: 700, y: 300 },
      description: "Player has died.",
      isInitial: false,
      parentId: "machine-player-controller",
    },
  ],

  transitions: [
    {
      id: "transition-idle-running",
      sourceStateId: "state-idle",
      targetStateId: "state-running",
      condition: "Player presses $move",
    },
    {
      id: "transition-running-idle",
      sourceStateId: "state-running",
      targetStateId: "state-idle",
      condition: "Player releases $move",
    },
    {
      id: "transition-running-jumping",
      sourceStateId: "state-running",
      targetStateId: "state-jumping",
      condition: "Player presses $jump",
      payload: [
        {
          name: "jump_force",
          type: "FLOAT",
          description: "Force applied to the player.",
        },
      ],
    },
    {
      id: "transition-jumping-dead",
      sourceStateId: "state-jumping",
      targetStateId: "state-dead",
      condition: "Player's `health` reaches zero",
    },
  ],
};
