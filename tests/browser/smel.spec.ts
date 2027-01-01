import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  page.on("pageerror", (error) => {
    throw error;
  });
  await page.route("https://**/*", (route) => route.abort());
  await page.goto("/");
  const editor = page.getByRole("textbox", { name: "Transition condition" });
  await editor.click();
  await page.keyboard.press("ControlOrMeta+a");
  await page.keyboard.press("Backspace");
});

for (const [char, type, query, value] of [
  ["&", "input", "j", "jump"],
  ["$", "state", "R", "Running"],
]) {
  test(type + " keyboard, position, insertion and icon", async ({ page }) => {
    const editor = page.locator(".tiptap");
    await page.keyboard.insertText(char);
    const menu = page.getByRole("listbox");
    await expect(menu).toBeVisible();
    await expect(menu).toBeInViewport();
    await page.keyboard.insertText(query);
    await expect(menu.getByRole("option")).toHaveCount(1);
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    await expect(editor).toHaveText(char + value);
    await expect(editor.locator(".smel-token-" + type)).toHaveText(
      char + value,
    );
    await expect(menu).toHaveCount(0);
    const token = page
      .getByTestId("preview")
      .locator("[data-smel=" + type + "]");
    await expect(token).toHaveText(value);
    await expect(
      token
        .locator(type === "state" ? "svg.iconify--lucide path" : "svg path")
        .first(),
    ).toBeAttached();
    await expect(token.locator("svg")).toBeVisible();
  });
}
test("property, literal markup, operators and dark mode", async ({ page }) => {
  const editor = page.locator(".tiptap");
  await page.keyboard.insertText("`");
  await expect(editor.locator(".smel-token-property")).toHaveText("`");
  await expect(page.getByRole("listbox")).toHaveCount(0);
  await page.keyboard.insertText(" &jump <b> سلام` && || !!");
  await expect(editor.locator(".smel-token-operator")).toHaveCount(3);
  const preview = page.getByTestId("preview");
  await expect(preview.locator("code")).toHaveText("&jump <b> سلام");
  await expect(preview.locator("b")).toHaveCount(0);
  await expect(preview.locator("[data-smel=operator] > span")).toHaveText([
    "AND",
    "OR",
    "NOT",
  ]);
  await expect(editor.locator(".smel-token-operator")).toHaveText([
    "&&",
    "||",
    "!!",
  ]);
  await page.evaluate(() => document.documentElement.classList.add("dark"));
  await expect(editor.locator(".smel-token-property")).toBeVisible();
});
test("escape, invalid boundaries and pointer replacement mid-token", async ({
  page,
}) => {
  const editor = page.locator(".tiptap");
  await page.keyboard.insertText("pressed&jump $Player(Idle) &jump!");
  await expect(editor.locator(".smel-token-input")).toHaveCount(0);
  await page.keyboard.press("Enter");
  await page.keyboard.insertText("&");
  const menu = page.getByRole("listbox");
  await expect(menu).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(menu).toHaveCount(0);
  await expect(editor.locator("[data-decoration-id]")).toHaveCount(0);
  await page.keyboard.insertText("x &jum");
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("ArrowLeft");
  await menu.getByText("jump", { exact: true }).click();
  await expect(editor.locator("p").last()).toHaveText("&x &jump");
});
test("preview, selection, lifecycle and source persistence", async ({
  page,
}, info) => {
  const editor = page.locator(".tiptap");
  const text =
    "When &jump is pressed, $Idle enters $Jumping && updates `velocity`.";
  await page.keyboard.insertText(text);
  const preview = page.getByTestId("preview");
  await expect(preview.locator("[data-smel]")).toHaveCount(5);
  for (const mode of ["light", "dark"]) {
    await page.evaluate(
      (mode) =>
        document.documentElement.classList.toggle("dark", mode === "dark"),
      mode,
    );
    const colors = await editor
      .locator('[class*="smel-token-"]')
      .evaluateAll((els) => els.map((el) => getComputedStyle(el).color));
    expect(new Set(colors).size).toBe(4);
    await page
      .locator("aside")
      .screenshot({ path: info.outputPath(mode + ".png") });
  }
  await page.keyboard.insertText(" &");
  await expect(page.getByRole("listbox")).toBeVisible();
  await page.getByRole("tab", { name: "Transitions" }).click();
  await expect(page.getByRole("listbox")).toHaveCount(0);
  const rows = page
    .getByRole("tabpanel")
    .getByRole("button")
    .filter({ has: page.locator(".state") });
  await rows.nth(1).press("Enter");
  await expect(editor).not.toHaveText(text + " &");
  await rows.first().press("Enter");
  await expect(editor).toHaveText(text + " &");
});
test("empty result and real keyboard navigation", async ({ page }) => {
  await page.keyboard.insertText("&zzzz");
  await expect(page.getByRole("listbox")).toHaveText("No matches");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("listbox")).toHaveCount(0);
  await page.keyboard.insertText(" &");
  const menu = page.getByRole("listbox");
  await expect(menu.getByRole("option").first()).toHaveText("jump");
  await page.keyboard.press("ArrowDown");
  await expect(menu.locator("[aria-selected=true]")).toHaveText("move");
  await page.keyboard.press("Enter");
  await expect(page.locator(".tiptap")).toHaveText("&zzzz &move");
});
test("source is plain text through undo and redo", async ({ page }) => {
  const editor = page.locator(".tiptap");
  await page.keyboard.insertText("(&jump) && $Running");
  await expect(editor.locator("svg,code,[data-smel]")).toHaveCount(0);
  await page.keyboard.press("ControlOrMeta+z");
  await expect(editor).not.toHaveText("(&jump) && $Running");
  await page.keyboard.press("ControlOrMeta+Shift+z");
  await expect(editor).toHaveText("(&jump) && $Running");
  await expect(page.getByTestId("preview").locator("[data-smel]")).toHaveCount(
    3,
  );
});
test("exact references stay closed at the start, middle and end of a token", async ({
  page,
}) => {
  const editor = page.locator(".tiptap");
  await page.keyboard.insertText("$Idle $Dead &jump");
  for (const text of ["$Idle", "$Dead", "&jump"]) {
    const token = editor.getByText(text, { exact: true });
    await token.click();
    await expect(editor.locator("[data-decoration-id]")).toHaveCount(0);
    await expect(page.getByRole("listbox")).toHaveCount(0);
    await page.keyboard.press("Home");
    const start = "$Idle $Dead &jump".indexOf(text);
    for (let i = 0; i <= start; i++) await page.keyboard.press("ArrowRight");
    for (let i = 1; i <= text.length; i++) {
      await expect(editor.locator("[data-decoration-id]")).toHaveCount(0);
      await expect(page.getByRole("listbox")).toHaveCount(0);
      if (i < text.length) await page.keyboard.press("ArrowRight");
    }
  }
});
for (const [token, prefix] of [
  ["$FreshState", "$Ru"],
  ["&freshInput", "&ju"],
]) {
  test(
    "first and repeated clicks stay quiet for " + token,
    async ({ page }) => {
      const editor = page.locator(".tiptap");
      const menu = page.getByRole("listbox");
      await page.keyboard.insertText("When " + token);
      await expect(menu).toHaveText("No matches");
      const reference = editor.getByText(token, { exact: true });
      await reference.click();
      await expect(menu).toHaveCount(0);
      await expect(editor.locator("[data-decoration-id]")).toHaveCount(0);
      await page.getByTestId("preview").click();
      await reference.click();
      await expect(menu).toHaveCount(0);
      await page.keyboard.press("End");
      await page.keyboard.insertText(" " + prefix + " ");
      await editor.getByText(prefix, { exact: true }).click();
      await expect(editor.locator("[data-decoration-id]")).toHaveCount(0);
      await expect(menu).toHaveCount(0);
      await page.keyboard.press("End");
      await page.keyboard.insertText(prefix);
      await expect(menu.getByRole("option")).toHaveCount(1);
    },
  );
}
