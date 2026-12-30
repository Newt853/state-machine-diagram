import type { StateNode, TransitionEdge } from "~/types/canvas";

import { useVueFlow, setupVueFlow } from "@xyflow/vue";

export function setupCanvasFlow() {
  return setupVueFlow<StateNode, TransitionEdge>();
}

export function useCanvasFlow() {
  return useVueFlow<StateNode, TransitionEdge>();
}
