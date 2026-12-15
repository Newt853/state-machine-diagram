import { CURRENT_SCHEMA_VERSION } from "~/constants/schema";
import type { StateMachine } from "~/types/entities";

export type CreateStateMachineProps = Omit<
  Partial<StateMachine>,
  "schemaVersion" | "name"
> & {
  name: string;
};

export function createStateMachine(
  props: CreateStateMachineProps,
): StateMachine {
  return {
    ...props,
    id: props.id || crypto.randomUUID(),
    schemaVersion: CURRENT_SCHEMA_VERSION,
    initialStateId: props.initialStateId || null,
    states: [],
    transitions: [],
  };
}
