import { Extension, type JSONContent } from "@tiptap/core";
import type { Node, ResolvedPos } from "@tiptap/pm/model";
import { Plugin, PluginKey } from "@tiptap/pm/state";
import { Decoration, DecorationSet } from "@tiptap/pm/view";
import { matchAt, tokenize } from "./engine";

export function toDocument(source: string): JSONContent {
  return {
    type: "doc",
    content: source
      .split("\n")
      .map((text) =>
        text
          ? { type: "paragraph", content: [{ type: "text", text }] }
          : { type: "paragraph" },
      ),
  };
}
export function fromDocument(doc: JSONContent) {
  return (
    doc.content
      ?.map(
        (block) =>
          block.content
            ?.map((n) => (n.type === "hardBreak" ? "\n" : (n.text ?? "")))
            .join("") ?? "",
      )
      .join("\n") ?? ""
  );
}

// PM positions count paragraph wrappers. SMEL offsets count a single newline.
function project(doc: Node) {
  const lines: { start: number; pos: number; text: string }[] = [];
  let start = 0;
  doc.forEach((block, offset) => {
    const text = block.textBetween(0, block.content.size, "", "\n");
    lines.push({ start, pos: offset + 1, text });
    start += text.length + 1;
  });
  const source = lines.map((l) => l.text).join("\n");
  const tokens = tokenize(source);
  return { lines, source, tokens };
}
const cache = new WeakMap<Node, ReturnType<typeof project>>();
function projection(doc: Node) {
  const result = cache.get(doc) ?? project(doc);
  cache.set(doc, result);
  return result;
}

export function suggestionMatch(char: "&" | "$", cursor: ResolvedPos) {
  if (cursor.depth !== 1) return null;
  const { lines, source, tokens } = projection(cursor.doc);
  const line = lines[cursor.index(0)];
  const delta = line.pos - line.start;
  const match = matchAt(source, cursor.pos - delta, char, tokens);
  if (!match) return null;
  const { from, to } = match.range;
  return { ...match, range: { from: from + delta, to: to + delta } };
}

function decorate(doc: Node) {
  const { lines, tokens } = projection(doc);
  const decorations: Decoration[] = [];
  let first = 0;
  for (const { start, pos, text } of lines) {
    while (tokens[first]?.to <= start) first++;
    for (
      let i = first;
      i < tokens.length && tokens[i].from < start + text.length;
      i++
    ) {
      const t = tokens[i];
      if (t.type === "text") continue;
      const from = pos + Math.max(0, t.from - start);
      const to = pos + Math.min(text.length, t.to - start);
      if (from < to)
        decorations.push(
          Decoration.inline(from, to, { class: "smel-token-" + t.type }),
        );
    }
  }
  return DecorationSet.create(doc, decorations);
}
export const highlightKey = new PluginKey<DecorationSet>("smelHighlight");
export const SmelHighlight = Extension.create({
  name: "smelHighlight",
  addProseMirrorPlugins() {
    return [
      new Plugin({
        key: highlightKey,
        state: {
          init: (_, state) => decorate(state.doc),
          apply: (tr, previous) =>
            tr.docChanged ? decorate(tr.doc) : previous,
        },
        props: { decorations: (state) => highlightKey.getState(state) },
      }),
    ];
  },
});
