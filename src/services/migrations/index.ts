import type { StateMachine } from "~/types/entities";

import { CURRENT_SCHEMA_VERSION, getMigration } from "~/schema/registery";
import { z } from "zod";

export class MigrationError extends Error {
  constructor(
    message: string,
    public readonly cause?: unknown,
  ) {
    super(message);
    this.name = "MigrationError";
  }
}

function validateInputStructure(input: unknown): MigrationError | number {
  const baseSchema = z.object({ schemaVersion: z.number().int().positive() });
  const versionResult = baseSchema.safeParse(input);
  return !versionResult.success
    ? new MigrationError(
        "Invalid State Machine file: missing or invalid schemaVersion.",
        versionResult.error,
      )
    : versionResult.data.schemaVersion;
}

function applyMigrations(
  input: unknown,
  version: number,
): MigrationError | StateMachine {
  if (version < CURRENT_SCHEMA_VERSION) {
    const migration = getMigration(version);
    if (migration) {
      const parsed = migration.previousSchema.safeParse(input);
      if (!parsed.success)
        return new MigrationError(
          `Invalid State Machine file for schema version ${version}.`,
          parsed.error,
        );
      const migrated = migration.migrate(parsed.data);
      const nextVersion = validateInputStructure(migrated);
      if (nextVersion instanceof MigrationError) return nextVersion;
      if (nextVersion !== version + 1)
        return new MigrationError(
          `Migration from version ${version} must produce version ${version + 1}.`,
        );
      return applyMigrations(migrated, nextVersion);
    } else {
      return new MigrationError(
        `No migration found for schema version ${version}.`,
      );
    }
  } else if (version > CURRENT_SCHEMA_VERSION) {
    return new MigrationError(
      `This file uses schema version ${version}, ` +
        `but this editor only supports version ${CURRENT_SCHEMA_VERSION}.`,
    );
  } else return input as StateMachine;
}

function validateFinalResult(input: unknown): MigrationError | StateMachine {
  const currentStateMachine = getMigration(CURRENT_SCHEMA_VERSION);
  if (!currentStateMachine)
    return new MigrationError(`No migration found for CURRENT_SCHEMA_VERSION.`);
  const finalResult = currentStateMachine.schema.safeParse(input);
  return !finalResult.success
    ? new MigrationError(
        "Migration produced an invalid State Machine.",
        finalResult.error,
      )
    : finalResult.data;
}

export function migrateMachine(input: unknown): StateMachine {
  const version = validateInputStructure(input);
  if (version instanceof MigrationError) throw version;
  const data = applyMigrations(input, version);
  if (data instanceof MigrationError) throw data;
  const final = validateFinalResult(data);
  if (final instanceof MigrationError) throw final;
  return final;
}
