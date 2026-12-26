import type { StateMachine } from "~/types/entities";

import { migration as migrationV1 } from "./v1/migration";
import { z } from "zod";

export const CURRENT_SCHEMA_VERSION = 1;

export const currentStateMachineSchema = getMigration(
  CURRENT_SCHEMA_VERSION,
)!.schema;

export const migrationsRegistery = {
  1: migrationV1,
} as const;

export function getMigration(version: number) {
  if (!Object.prototype.hasOwnProperty.call(migrationsRegistery, version))
    return undefined;
  return migrationsRegistery[version as keyof typeof migrationsRegistery];
}

export function migrateStateMachine(
  data: unknown,
  fromVersion: number,
): z.output<typeof currentStateMachineSchema> {
  let migratedData: unknown = data;

  for (
    let version = fromVersion + 1;
    version <= CURRENT_SCHEMA_VERSION;
    version++
  ) {
    const migration = getMigration(version);
    if (!migration) {
      const errorMessage = `Missing migration from version ${version - 1} to ${version}`;
      throw new Error(errorMessage);
    }

    const previousData = migration.previousSchema.parse(migratedData);
    migratedData = migration.schema.parse(migration.migrate(previousData));
  }

  return currentStateMachineSchema.parse(migratedData);
}

export function getSchemaVersion(data: unknown): number {
  return typeof data !== "object" || data === null || !("schemaVersion" in data)
    ? 1
    : z.number().int().nonnegative().parse(data.schemaVersion);
}
