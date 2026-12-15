import { z } from "zod";

export function defineMigration<
  TPrevious extends z.ZodType,
  TCurrent extends z.ZodType,
>(
  previousSchema: TPrevious,
  schema: TCurrent,
  migrate: (data: z.output<TPrevious>) => z.output<TCurrent>,
) {
  return {
    previousSchema,
    schema,
    migrate,
  };
}
