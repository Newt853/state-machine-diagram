import type { TreeItem, ContextMenuItem } from "@nuxt/ui";

export type TreeMarker = `state-key-${string}`;

export interface StatesTreeItem extends Omit<TreeItem, "children"> {
  id: string;
  isInitial: boolean;
  children?: StatesTreeItem[];
  options?: ContextMenuItem[];
}

export interface ContextTarget {
  element: HTMLElement;
  key: TreeMarker;
  item: StatesTreeItem;
}

export interface ContextMenuContext {
  key: TreeMarker;
  opener: HTMLElement;
}
