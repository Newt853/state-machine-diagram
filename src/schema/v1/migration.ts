import { StateMachineSchema } from "./schema";
import { defineMigration } from "../define-migration";

export const migration = defineMigration(
  StateMachineSchema,
  StateMachineSchema,
  (data) => ({
    ...data,
    schemaVersion: 1 as const,
  }),
);
