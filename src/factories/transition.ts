import type { Transition } from "~/types/entities";

export type createTransitionProps = Omit<Transition, "id"> & { id?: string };

export function createTransition(props: createTransitionProps): Transition {
  return {
    ...props,
    id: props.id || crypto.randomUUID(),
  };
}
