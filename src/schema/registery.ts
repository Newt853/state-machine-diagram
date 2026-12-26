import { migration as migrationV1 } from "./v1/migration";

export const CURRENT_SCHEMA_VERSION = 1;

export const migrationsRegistery = {
  1: migrationV1,
} as const;

export function getMigration(version: number) {
  if (!Object.prototype.hasOwnProperty.call(migrationsRegistery, version))
    return undefined;
  return migrationsRegistery[version as keyof typeof migrationsRegistery];
}
