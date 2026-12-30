import { z } from "zod";
import { GODOT_VARIANT_TYPES } from "./godot-variant-types";
import { STATE_COLORS } from "./state-colors";

const GodotVariantTypeSchema = z.enum(GODOT_VARIANT_TYPES);

const StateColors = z.enum(STATE_COLORS);

const PositionSchema = z.object({
  x: z.number(),
  y: z.number(),
});

const StateSchema = z.object({
  id: z.string().min(1),
  name: z.string(),
  description: z.string().optional(),
  position: PositionSchema,
  parentId: z.string().min(1),
  isInitial: z.boolean(),
  color: StateColors.optional(),
});

const TransitionPayloadFieldSchema = z.object({
  name: z.string(),
  type: GodotVariantTypeSchema.optional(),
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
  states: z.array(StateSchema),
  transitions: z.array(TransitionSchema),
});

export type StateMachine = z.infer<typeof StateMachineSchema>;
