import type { State } from "~/types/entities";

export type CreateStateProps = Omit<State, "id" | "type" | "position"> & {
  id?: string;
  type?: State["type"];
  position?: State["position"];
};

export function createState(props: CreateStateProps): State {
  const defualtPosition = { x: 0, y: 0 };
  return {
    ...props,
    id: props.id || crypto.randomUUID(),
    position: props.position
      ? { ...defualtPosition, ...props.position }
      : defualtPosition,
    type: props.type ?? "normal",
  };
}
