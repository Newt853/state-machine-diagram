import { isIdentifier } from "./engine";

export interface SmelSuggestionItem {
  label: string;
  type?: "label" | "separator";
  icon?: string;
  description?: string;
  disabled?: boolean;
  [key: string]: unknown;
}
type Item = SmelSuggestionItem;
export interface SuggestionOptions {
  items: Item[] | Item[][];
  filterFields?: string[];
  filter?: (item: Item, query: string) => boolean;
  sort?: (a: Item, b: Item) => number;
  limit?: number;
  empty?: string;
}

function itemGroups(items: SuggestionOptions["items"]): Item[][] {
  return (Array.isArray(items[0]) ? items : [items]) as Item[][];
}

export function hasExactItem(items: SuggestionOptions["items"], query: string) {
  return (
    query.length > 0 &&
    itemGroups(items).some((group) =>
      group.some(
        (item) => !item.type && !item.disabled && item.label === query,
      ),
    )
  );
}

export function menuGroups(
  options: SuggestionOptions,
  query: string,
): Item[][] {
  const {
    items,
    filterFields = ["label"],
    filter,
    sort,
    empty = "No matches",
  } = options;
  const groups = itemGroups(items);
  const exact = hasExactItem(items, query);
  let left = options.limit ?? 42;
  const result: Item[][] = [];
  for (const group of groups) {
    const rows: Item[] = [];
    let pending: Item[] = [];
    let batch: Item[] = [];
    function flush() {
      if (sort) batch.sort(sort);
      for (const item of batch) {
        if (left <= 0) break;
        rows.push(
          ...pending,
          item.disabled ? { ...item, type: "label" } : item,
        );
        pending = [];
        left--;
      }
      batch = [];
    }
    for (const item of group) {
      if (item.type) {
        flush();
        if (item.type === "label") pending = [item];
        else if (rows.length) pending = [item];
      } else if (
        isIdentifier(item.label) &&
        (!exact ||
          (!item.disabled &&
            item.label !== query &&
            item.label.startsWith(query))) &&
        (filter
          ? filter(item, query)
          : filterFields.some((field) =>
              String(item[field] ?? "")
                .toLowerCase()
                .includes(query.toLowerCase()),
            ))
      ) {
        batch.push(item);
      }
    }
    flush();
    if (rows.length) result.push(rows);
  }
  if (exact) return result;
  return result.length ? result : [[{ type: "label", label: empty }]];
}
