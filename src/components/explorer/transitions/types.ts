import type { State } from "~/types/entities";

export interface TransitionsListItem {
  id: string;
  source: State;
  target: State;
  condition: string;
}
