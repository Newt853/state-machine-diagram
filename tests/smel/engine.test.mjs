import test from "node:test";
import assert from "node:assert/strict";
import { tokenize, parse, matchAt } from "../../src/smel/engine.ts";

function check(s) {
  const { tokens } = parse(s);
  assert.equal(tokens.map((t) => t.raw).join(""), s);
  let offset = 0;
  for (const t of tokens) {
    assert.equal(t.from, offset);
    assert.equal(t.raw, s.slice(offset, t.to));
    offset = t.to;
  }
  return tokens.filter((t) => t.type !== "text");
}
for (const id of "walk Punch ChargedPunch hit1 hit-and-run hit_and_slide Player Player1 Player-Idle Player_Idle".split(
  " ",
)) {
  test(id, () => {
    for (const c of ["&", "$"]) {
      const [t] = check(c + id);
      assert.equal(t.type, c === "&" ? "input" : "state");
      assert.equal(t.value, id);
    }
  });
}
for (const s of [
  "&1hit",
  "&hit!",
  "&hit.name",
  "$1Player",
  "$Player(Idle)",
  "$Player.Name",
  "&jump[Idle]",
  "{&jump}",
  "pressed&&released",
  "pressed||released",
  "pressed!!released",
  "&walk&&$Player",
  "&&&jump",
  "&jump&&",
  "!!&attack",
  "&attack!!",
  "$$x",
  "@x",
  "&é",
  "&",
  "$",
  "",
]) {
  test("plain " + s, () => assert.deepEqual(check(s), []));
}
test("boundaries", () => {
  for (const a of ["", " ", "\t", "\n", "(", "[", ",", ";"])
    for (const b of ["", " ", "\n", ")", "]", ",", ";"])
      for (const t of ["&&", "||", "!!", "&hit", "$Move"])
        assert.equal(check(a + t + b)[0].raw, t);
  assert.equal(check("&hit name")[0].value, "hit");
});
test("free form, adjacent, unicode and unclosed", () => {
  assert.deepEqual(
    check("😀a`x.y````Player Health\n&hit").map((t) => t.value),
    ["x.y", "", "Player Health\n&hit"],
  );
  assert.equal(check("سلام\n&jump && $Player").length, 3);
});
test("odd and even escapes", () => {
  for (let i = 0; i < 10; i++) {
    const slashes = "\\".repeat(i);
    assert.equal(check(slashes + "`abc").length, 1 - (i % 2));
    assert.equal(check("`a" + slashes + "` &hit").length, 2 - (i % 2));
  }
});
test("suggestion boundaries and full range", () => {
  assert.deepEqual(matchAt("(&jump)", 4, "&"), {
    query: "jump",
    text: "&jump",
    range: { from: 1, to: 6 },
  });
  assert.equal(matchAt("$", 1, "$").query, "");
  for (const s of [
    "a&jump",
    "&jump(Idle)",
    "&jump!!",
    "\\&jump",
    "` &jump",
    "&1",
    "&&",
  ]) {
    assert.equal(
      matchAt(s, s.includes("jump") ? s.indexOf("jump") + 4 : s.length, "&"),
      null,
    );
  }
  assert.equal(tokenize("")[0], undefined);
});
test("query and replacement cover the entire token at every cursor position", () => {
  for (const text of ["$Idle", "$Dead", "&jump"]) {
    for (let i = 1; i <= text.length; i++) {
      assert.deepEqual(matchAt("(" + text + ")", 1 + i, text[0]), {
        query: text.slice(1),
        text,
        range: { from: 1, to: text.length + 1 },
      });
    }
  }
});
