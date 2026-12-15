import type { Transition } from "~/types/entities";

export type CreateTransitionProps = Omit<Transition, "id"> & { id?: string };

export function createTransition(props: CreateTransitionProps): Transition {
  return {
    ...props,
    id: props.id || crypto.randomUUID(),
  };
}
