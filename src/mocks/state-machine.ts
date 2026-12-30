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
      isInitial: false,
      parentId: "machine-player-controller",
      color: "BLUE",
    },
    {
      id: "state-running",
      name: "Running",
      position: { x: 400, y: 100 },
      description: "Player is moving.",
      isInitial: false,
      parentId: "machine-player-controller",
      color: "ORANGE",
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
    {
      id: "state-attack",
      name: "Attack",
      position: { x: 1000, y: 300 },
      description: "Player has died.",
      isInitial: true,
      parentId: "machine-player-controller",
    },
    {
      id: "state-attack-punch",
      name: "Punch",
      position: { x: 1300, y: 300 },
      description: "Player has died.",
      isInitial: true,
      parentId: "state-attack",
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
      id: "transition-idle-jumping",
      sourceStateId: "state-idle",
      targetStateId: "state-jumping",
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
