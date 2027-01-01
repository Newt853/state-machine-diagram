import ts from 'typescript'
import { parse } from 'vue/compiler-sfc'
import { posix as path } from 'node:path'

// Match tsconfig.json. Resolve relative paths before applying layer rules.
const aliases = { '~': 'src', '@': 'src/components', '$': 'src/composables', '&': 'src/assets' }
const core = /^src\/(?:schema|services\/migrations)\//
const ui = /^src\/(?:components|pages)\/|\.vue$/
const reviewed = new Set([
  '@tiptap/core', '@tiptap/pm', '@tiptap/vue-3', '@tiptap/suggestion',
  '@nuxt/ui', '@tauri-apps/api', '@tauri-apps/plugin-opener', '@vue/devtools-api',
  '@xyflow/vue', 'pinia', 'tailwindcss', 'vue', 'vue-router', 'zod'
])

export function unreviewed(manifest) {
  return Object.keys({ ...manifest.dependencies, ...manifest.optionalDependencies })
    .filter(name => !reviewed.has(name))
}

function resolve(file, spec) {
  const [prefix, ...rest] = spec.split('/')
  if (Object.hasOwn(aliases, prefix)) return path.join(aliases[prefix], ...rest)
  return spec.startsWith('.') ? path.join(path.dirname(file), spec) : spec
}

function importRule(file, spec) {
  const target = resolve(file, spec)
  if (file === 'src/smel/engine.ts')
    return 'Keep the SMEL engine self-contained'
  if (file === 'src/smel/SmelRenderer.vue' &&
      !/^(vue|@nuxt\/ui(\/.*)?|src\/smel\/engine(\.ts)?)$/.test(target))
    return 'Keep the renderer independent of editor code'
  if (core.test(file) && !core.test(target) && !/^(zod(\/|$)|src\/types\/entities(\.d\.ts)?$)/.test(target))
    return 'Keep schema and migration logic independent of presentation and platform code'
  if (/^src\/store\//.test(file) && ui.test(target))
    return 'Stores must not depend on views'
  if (/^(@nuxt\/ui\/(dist|src)\/|.*\/node_modules\/)/.test(target))
    return 'Use public package entry points'
  if (/^(@vue-flow\/|vuex($|\/)|element-plus($|\/)|primevue($|\/)|vuetify($|\/)|@tiptap\/vue-3\/dist\/)/.test(target))
    return 'Reuse the project UI, state and canvas stack'
}

export function inspect(file, source) {
  const issues = []
  const report = (line, message) => issues.push(file + ':' + line + ' ' + message)

  function script(code, name, offset = 0) {
    const tree = ts.createSourceFile(name, code, ts.ScriptTarget.Latest, true)
    for (const error of tree.parseDiagnostics)
      report(offset + tree.getLineAndCharacterOfPosition(error.start).line + 1,
        ts.flattenDiagnosticMessageText(error.messageText, ' '))
    function visit(node) {
      const call = ts.isCallExpression(node)
      const line = () => offset + tree.getLineAndCharacterOfPosition(node.getStart(tree)).line + 1
      let spec
      if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) spec = node.moduleSpecifier
      if (ts.isExternalModuleReference(node)) spec = node.expression
      if (ts.isImportTypeNode(node)) spec = node.argument.literal
      if (call && (node.expression.kind === ts.SyntaxKind.ImportKeyword ||
          node.expression.getText(tree) === 'require')) spec = node.arguments[0]
      if (spec && ts.isStringLiteralLike(spec)) {
        const reason = importRule(file, spec.text)
        if (reason) report(line(), reason + ' (' + spec.text + ')')
      }
      if (call) {
        const callee = node.expression.getText(tree)
        if (/^(createApp|createPinia|createRouter)$/.test(callee) && file !== 'src/main.ts')
          report(line(), 'Reuse the existing application, store and router')
        if (/^(document\.execCommand|window\.getSelection|document\.getSelection)$/.test(callee))
          report(line(), 'Use framework commands and selection APIs')
        if (core.test(file) && /^(ref|reactive|computed|defineStore|useRouter|useRoute)$/.test(callee))
          report(line(), 'Keep framework state out of the domain')
      }
      ts.forEachChild(node, visit)
    }
    visit(tree)
  }

  if (!file.endsWith('.vue')) script(source, file)
  else {
    const { descriptor, errors } = parse(source, { filename: file })
    for (const error of errors) report(error.loc?.start.line ?? 1, String(error))
    for (const part of [descriptor.script, descriptor.scriptSetup]) {
      if (!part) continue
      if (part.src) {
        const reason = importRule(file, part.src)
        if (reason) report(part.loc.start.line, reason)
      }
      script(part.content, file + '.' + (part.lang || 'js'), part.loc.start.line - 1)
    }
    function walk(node) {
      if (node.type === 1) {
        for (const prop of node.props) {
          const key = prop.type === 6 ? prop.name : prop.name === 'bind' ? prop.arg?.content : ''
          if (key?.toLowerCase() === 'contenteditable' && prop.value?.content !== 'false')
            report(prop.loc.start.line, 'Use UEditor instead of a hand-built editable surface')
          if (key === 'role' && /^(menu|menubar|listbox|combobox)$/.test(prop.value?.content))
            report(prop.loc.start.line, 'Use Nuxt UI menu or selection primitives')
          if (prop.type === 7 && prop.name === 'html')
            report(prop.loc.start.line, 'Use safe Vue rendering and component slots')
        }
      }
      for (const child of node.children ?? []) walk(child)
    }
    if (descriptor.template?.ast) walk(descriptor.template.ast)
  }
  return issues
}
