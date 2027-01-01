import { test, expect, afterEach } from "vitest";
import { Editor, Node } from "@tiptap/core";
import {
  SmelHighlight,
  highlightKey,
  toDocument,
  fromDocument,
  suggestionMatch,
} from "../../src/smel/highlight";

const extensions = [
  Node.create({ name: "doc", topNode: true, content: "paragraph+" }),
  Node.create({
    name: "paragraph",
    group: "block",
    content: "text*",
    renderHTML: () => ["p", 0],
  }),
  Node.create({ name: "text", group: "inline" }),
  SmelHighlight,
];
const editors: Editor[] = [];
function create(s: string) {
  const e = new Editor({ extensions, content: toDocument(s) });
  editors.push(e);
  return e;
}
afterEach(() => editors.splice(0).forEach((e) => e.destroy()));
test("raw paragraphs and hard breaks", () => {
  for (const s of ["", "<&>\n\n", "  👀 تست\n&foo\n"])
    expect(fromDocument(toDocument(s))).toBe(s);
  expect(
    fromDocument({ content: [{ content: [{ type: "hardBreak" }] }] }),
  ).toBe("\n");
});
test("inline classes across paragraphs without document mutation", () => {
  const s = "&hit $A && `speed\n&jump` $Bad!";
  const e = create(s);
  for (const t of ["input", "state", "operator", "property"])
    expect(e.view.dom.querySelector(".smel-token-" + t)).toBeTruthy();
  expect(highlightKey.getState(e.state)?.find()).toHaveLength(5);
  expect(fromDocument(e.getJSON())).toBe(s);
  expect(
    suggestionMatch("&", e.state.doc.resolve(s.indexOf("&jump") + 4)),
  ).toBeNull();
});
test("selection reuses decorations, edits invalidate them, instances isolated", () => {
  const a = create("&jump"),
    b = create("$Run");
  const previous = highlightKey.getState(a.state);
  a.commands.setTextSelection(3);
  expect(highlightKey.getState(a.state)).toBe(previous);
  a.view.dispatch(a.state.tr.insertText("!", 6));
  expect(highlightKey.getState(a.state)?.find()).toHaveLength(0);
  expect(b.view.dom.querySelector(".smel-token-state")?.textContent).toBe(
    "$Run",
  );
});
test("middle replacement maps past unicode and blank lines", () => {
  const e = create("😀\n\n$Player");
  expect(suggestionMatch("$", e.state.doc.resolve(10))).toEqual({
    range: { from: 7, to: 14 },
    text: "$Player",
    query: "Player",
  });
});
