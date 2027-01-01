import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { inspect, unreviewed } from './policy.mjs'

const root = new URL('../../', import.meta.url)
const read = file => readFileSync(new URL(file, root), 'utf8')

test('Application sources respect ownership and framework boundaries', () => {
  const files = readdirSync(fileURLToPath(new URL('src/', root)), { recursive: true })
    .filter(name => /\.(vue|[cm]?[jt]sx?)$/.test(name))
    .map(name => 'src/' + name.replaceAll('\\', '/'))
  assert.ok(files.includes('src/main.ts') && files.includes('src/App.vue'))
  const issues = files.flatMap(file => inspect(file, read(file)))
  assert.deepEqual(issues, [], issues.join('\n'))
})

test('New runtime packages require a reuse decision', () => {
  assert.deepEqual(unreviewed(JSON.parse(read('package.json'))), [])
})

test('Unknown runtime and optional packages are flagged', () => {
  assert.deepEqual(unreviewed({ dependencies: { vue: '3', other: '1' },
    optionalDependencies: { another: '1' } }), ['other', 'another'])
})

const cases = [
  ['engine UI dependency', 'smel/engine.ts', 'import { ref } from "vue"', /self-contained/],
  ['renderer editor dependency', 'smel/SmelRenderer.vue', '<script setup>import "@tiptap/core"</script>', /independent/],
  ['renderer barrel dependency', 'smel/SmelRenderer.vue', '<script setup>import "~/smel"</script>', /independent/],
  ['schema imports UI', 'schema/v1/x.ts', 'import { ref } from "vue"', /independent/],
  ['migration re-exports a store', 'services/migrations/x.ts', 'export * from "../../store/state-machine"', /independent/],
  ['dynamic alias', 'schema/x.ts', 'import("@/canvas/Index.vue")', /independent/],
  ['auto-imported reactivity', 'schema/x.ts', 'const x = ref(1)', /framework state/],
  ['store imports view', 'store/x.ts', 'import type { X } from "~/pages/Index.vue"', /views/],
  ['private UI import', 'x.vue', '<script setup>import X from "@nuxt/ui/dist/x"</script>', /public package/],
  ['second store', 'x.ts', 'createPinia()', /existing application/],
  ['alternate canvas', 'x.js', 'require("@vue-flow/core")', /project UI/],
  ['editable surface', 'x.vue', '<template><div :contenteditable="enabled"/></template>', /UEditor/],
  ['parallel menu', 'x.vue', '<template><ul role="menu"/></template>', /Nuxt UI/],
  ['HTML injection', 'x.vue', '<template><div v-html="text"/></template>', /safe Vue/],
  ['manual selection', 'x.ts', 'window.getSelection()', /selection APIs/],
]
for (const [label, file, code, reason] of cases)
  test('Reject ' + label, () => assert.match(inspect('src/' + file, code).join('\n'), reason))

test('Allow public components, inert text and domain dependencies', () => {
  assert.deepEqual(inspect('src/components/A.vue',
    '<template><UContextMenu><UEditor/><UIcon name="x"/></UContextMenu></template>' +
    '<script setup lang="ts">import type { ContextMenuItem } from "@nuxt/ui"</script>'), [])
  assert.deepEqual(inspect('src/schema/v1/a.ts',
    'import {z} from "zod"; import "../define-migration"; // createPinia()'), [])
})
