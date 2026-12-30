import { Node, Edge } from "@xyflow/vue";
import { State, StateColors, Transition } from "./entities";

export type StateNode = Node<State, "state">;

export type TransitionEdge = Edge<Transition, "transition">;
