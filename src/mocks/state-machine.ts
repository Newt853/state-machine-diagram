import type { StateMachine } from "~/types/entities";
import { CURRENT_SCHEMA_VERSION } from "~/schema/registery";

export const mockStateMachine: StateMachine = {
  id: "machine-player-controller",
  name: "Player Controller",
  schemaVersion: CURRENT_SCHEMA_VERSION,
  initialStateId: "state-idle",

  states: [
    {
      id: "state-idle",
      name: "Idle",
      type: "normal",
      position: { x: 100, y: 100 },
      description: "Player is standing still.",
    },
    {
      id: "state-running",
      name: "Running",
      type: "normal",
      position: { x: 400, y: 100 },
      description: "Player is moving.",
    },
    {
      id: "state-jumping",
      name: "Jumping",
      type: "normal",
      position: { x: 400, y: 300 },
      description: "Player is jumping.",
    },
    {
      id: "state-dead",
      name: "Dead",
      type: "final",
      position: { x: 700, y: 300 },
      description: "Player has died.",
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
