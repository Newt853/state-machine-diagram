import { mount } from "@vue/test-utils";
import { h, defineComponent, createSSRApp } from "vue";
import { renderToString } from "vue/server-renderer";
import { expect, test } from "vitest";
import SmelRenderer from "../../src/smel/SmelRenderer.vue";

const global = {
  components: {
    UIcon: { template: "<svg/>" },
    UBadge: { template: "<span><slot /></span>" },
  },
};
test("custom component, slot, classes and token events", async () => {
  const input = defineComponent({
    props: ["token"],
    setup: (p) => () => h("strong", p.token.value),
  });
  const w = mount(SmelRenderer, {
    global,
    props: {
      content: "&jump $Run",
      renderers: { input },
      classes: { state: "forest" },
    },
    slots: { state: ({ token }) => h("em", token.value) },
  });
  expect(w.get("strong").text()).toBe("jump");
  expect(w.get(".forest em").text()).toBe("Run");
  const el = w.get(".forest");
  for (const action of ["click", "mouseenter", "mouseleave"])
    await el.trigger(action);
  for (const event of ["tokenClick", "tokenHover", "tokenLeave"])
    expect(w.emitted(event)?.[0][0]).toMatchObject({
      type: "state",
      raw: "$Run",
    });
  w.unmount();
});
test("SSR escapes values, preserves whitespace and unclosed property", async () => {
  const app = createSSRApp(SmelRenderer, { content: "سلام  <script>\n`<img>" });
  for (const [k, v] of Object.entries(global.components)) app.component(k, v);
  const html = await renderToString(app);
  expect(html).toContain("سلام  &lt;script&gt;\n");
  expect(html).toContain("&lt;img&gt;");
  expect(html).not.toContain("`");
});
test("empty renderer and reactive updates", async () => {
  const w = mount(SmelRenderer, { global, props: { content: "" } });
  expect(w.text()).toBe("");
  await w.setProps({ content: "&x $y !! `a`" });
  expect(w.text()).toBe("x y NOT a");
  w.unmount();
});
