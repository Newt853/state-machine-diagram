import { expect, test } from "vitest";
import { menuGroups } from "../../src/smel/suggestions";

test("groups, disabled navigation, search and limit", () => {
  const items = [
    [{ label: "One", disabled: true, description: "run" }],
    [{ label: "Two", description: "run" }, { label: "Three" }],
  ];
  expect(menuGroups({ items, filterFields: ["description"] }, "run")).toEqual([
    [{ ...items[0][0], type: "label" }],
    [items[1][0]],
  ]);
  expect(menuGroups({ items, limit: 1 }, "")).toHaveLength(1);
  expect(menuGroups({ items }, "missing")[0][0].type).toBe("label");
});
test("filter and sort without mutating originals", () => {
  const items = ["C", "A", "B", "no spaces"].map((label) => ({ label }));
  expect(
    menuGroups(
      {
        items,
        filter: (i) => i.label !== "B",
        sort: (a, b) => a.label.localeCompare(b.label),
      },
      "",
    ),
  ).toEqual([[items[1], items[0]]]);
  expect(items[0].label).toBe("C");
});
test("labels and separators with empty groups", () => {
  expect(
    menuGroups(
      {
        items: [
          { type: "label", label: "Actions" },
          { label: "jump" },
          { type: "separator", label: "" },
          { label: "walk" },
        ],
      },
      "jum",
    )[0],
  ).toHaveLength(2);
});
test("only longer completions survive an exact match, even with groups and a limit", () => {
  const items = [
    [
      { label: "Dead" },
      { label: "Undead" },
      { label: "DeadEnd", disabled: true },
    ],
  ];
  expect(menuGroups({ items }, "Dead")).toEqual([]);
  items.push([{ label: "DeadBurn" }]);
  expect(menuGroups({ items, limit: 1 }, "Dead")).toEqual([
    [{ label: "DeadBurn" }],
  ]);
});
