export type SmelTokenType =
  "text" | "input" | "state" | "property" | "operator";
export interface SmelToken {
  type: SmelTokenType;
  from: number;
  to: number;
  raw: string;
  value: string;
}
export interface SmelDocument {
  source: string;
  tokens: SmelToken[];
}

export const isIdentifier = (s: string) => /^[A-Za-z][A-Za-z0-9_-]*$/.test(s);
const before = (s: string, i: number) => !i || /[\s([,;]/.test(s[i - 1]);
const after = (s: string, i: number) =>
  i === s.length || /[\s)\],;]/.test(s[i]);
const part = (c: string) => /[A-Za-z0-9_-]/.test(c);

export function escaped(s: string, i: number) {
  let count = 0;
  while (s[--i] === "\\") count++;
  return count % 2 === 1;
}

export function tokenize(s: string): SmelToken[] {
  const tokens: SmelToken[] = [];
  let start = 0;
  function push(type: SmelTokenType, to: number, value?: string) {
    if (start === to) return;
    const raw = s.slice(start, to);
    tokens.push({ type, from: start, to, raw, value: value ?? raw });
    start = to;
  }
  for (let i = 0; i < s.length;) {
    const c = s[i];
    if (c === "`" && !escaped(s, i)) {
      push("text", i++);
      const body = i;
      while (i < s.length && (s[i] !== "`" || escaped(s, i))) i++;
      const value = s.slice(body, i);
      if (i < s.length) i++;
      push("property", i, value);
      continue;
    }
    if ("&$|!".includes(c) && before(s, i)) {
      if (c !== "$" && s[i + 1] === c && after(s, i + 2)) {
        push("text", i);
        i += 2;
        push("operator", i);
        continue;
      }
      if (c === "&" || c === "$") {
        let end = i + 1;
        while (end < s.length && part(s[end])) end++;
        const name = s.slice(i + 1, end);
        if (isIdentifier(name) && after(s, end)) {
          push("text", i);
          push(c === "&" ? "input" : "state", end, name);
          i = end;
          continue;
        }
      }
    }
    i++;
  }
  push("text", s.length);
  return tokens;
}

export function parse(source: string): SmelDocument {
  return { source, tokens: tokenize(source) };
}

export function matchAt(
  s: string,
  cursor: number,
  char: "&" | "$",
  tokens?: SmelToken[],
) {
  if (cursor < 1 || cursor > s.length) return null;
  let from = cursor - 1;
  while (from >= 0 && part(s[from])) from--;
  if (s[from] !== char || !before(s, from)) return null;
  let to = cursor;
  while (to < s.length && part(s[to])) to++;
  if (!after(s, to) || (to > from + 1 && !isIdentifier(s.slice(from + 1, to))))
    return null;
  if (
    (tokens ?? tokenize(s)).some(
      (t) => t.type === "property" && from >= t.from && from < t.to,
    )
  )
    return null;
  return {
    range: { from, to },
    query: s.slice(from + 1, cursor),
    text: s.slice(from, to),
  };
}
