import { z } from "zod";

const PositionSchema = z.object({
  x: z.number(),
  y: z.number(),
});

const StateSchema = z.object({
  id: z.string().min(1),
  name: z.string(),
  description: z.string().optional(),
  type: z.enum(["normal", "final", "submachine"]),
  childMachinePath: z.string().optional(),
  position: PositionSchema,
});

const TransitionPayloadFieldSchema = z.object({
  name: z.string(),
  type: z.string().optional(),
  description: z.string().optional(),
});

const TransitionSchema = z.object({
  id: z.string().min(1),
  sourceStateId: z.string().min(1),
  targetStateId: z.string().min(1),
  condition: z.string(),
  payload: z.array(TransitionPayloadFieldSchema).optional(),
});

export const StateMachineSchema = z.object({
  id: z.string().min(1),
  name: z.string(),
  schemaVersion: z.literal(1),
  initialStateId: z.string().nullable(),
  states: z.array(StateSchema),
  transitions: z.array(TransitionSchema),
});

export type StateMachine = z.infer<typeof StateMachineSchema>;
