import { z } from "zod";
import { getMigration, CURRENT_SCHEMA_VERSION } from "~/schema/registery";

const currentStateMachine = getMigration(CURRENT_SCHEMA_VERSION);

export type StateMachine = z.infer<typeof currentStateMachine.schema>;

export type State = StateMachine["states"][number];

export type Transition = StateMachine["transitions"][number];

export type TransitionPayloadField = NonNullable<Transition["payload"]>[number];

export type GodotVariantType = NonNullable<TransitionPayloadField["type"]>;

export type StateColors = NonNullable<State["color"]>;
