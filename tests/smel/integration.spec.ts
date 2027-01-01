import { mount } from "@vue/test-utils";
import { expect, test, vi } from "vitest";
import { h } from "vue";
import ui from "@nuxt/ui/vue-plugin";
import SmelEditor from "../../src/smel/SmelEditor.vue";

test("two real UEditors support slots, reactive options and teardown", async () => {
  // jsdom has no layout. Playwright exercises actual scrolling.
  HTMLElement.prototype.scrollIntoView ??= vi.fn();
  const options = {
    global: { plugins: [ui] },
    attachTo: document.body,
    props: {
      modelValue: "",
      inputs: {
        items: [{ label: "blocked", disabled: true }, { label: "jump" }],
      },
      states: { items: [] },
    },
    slots: { input: ({ item }) => h("strong", "Use " + item.label) },
  };
  const a = mount(SmelEditor, options);
  const b = mount(SmelEditor, options);
  try {
    await vi.waitFor(() => expect(a.find(".tiptap").exists()).toBe(true));
    const editor = (
      a.findComponent({ name: "Editor" }).vm as unknown as {
        editor: import("@tiptap/vue-3").Editor;
      }
    ).editor;
    editor.commands.insertContent("&");
    await vi.waitFor(() =>
      expect(document.querySelector("[role=option] strong")?.textContent).toBe(
        "Use jump",
      ),
    );
    expect(document.querySelectorAll("[role=option]")).toHaveLength(1);
    await a.setProps({ inputs: { items: [{ label: "dash" }] } });
    await vi.waitFor(() =>
      expect(document.querySelector("[role=option] strong")?.textContent).toBe(
        "Use dash",
      ),
    );
    expect(b.get(".tiptap").text()).toBe("");
  } finally {
    a.unmount();
    b.unmount();
  }
  expect(document.querySelector("[role=listbox]")).toBeNull();
});
test("a longer state completion replaces the whole reference from inside", async () => {
  HTMLElement.prototype.scrollIntoView ??= vi.fn();
  const w = mount(SmelEditor, {
    global: { plugins: [ui] },
    attachTo: document.body,
    props: {
      modelValue: "$Dead",
      inputs: { items: [] },
      states: {
        items: [{ label: "Dead" }, { label: "DeadBurn" }, { label: "Idle" }],
      },
    },
    slots: { state: ({ item }) => h("strong", item.label) },
  });
  try {
    await vi.waitFor(() => expect(w.find(".tiptap").exists()).toBe(true));
    const editor = (
      w.findComponent({ name: "Editor" }).vm as unknown as {
        editor: import("@tiptap/vue-3").Editor;
      }
    ).editor;
    editor.commands.setTextSelection(2);
    await vi.waitFor(() =>
      expect(document.querySelector("[role=listbox]")?.textContent).toBe(
        "DeadBurn",
      ),
    );
    document
      .querySelector("[role=option]")!
      .dispatchEvent(new MouseEvent("mousedown", { bubbles: true }));
    expect(editor.getText()).toBe("$DeadBurn");
  } finally {
    w.unmount();
  }
});
