import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import vm from 'node:vm'
import { fileURLToPath, pathToFileURL } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

test('GPL-3.0 legal and attribution files exist and credit upstream', () => {
  const license = fs.readFileSync(path.join(ROOT, 'LICENSE'), 'utf8')
  const notice = fs.readFileSync(path.join(ROOT, 'NOTICE'), 'utf8')
  const thirdParty = fs.readFileSync(path.join(ROOT, 'THIRD_PARTY_NOTICES.md'), 'utf8')
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'))

  assert.equal(pkg.license, 'GPL-3.0-only')
  assert.match(license, /GNU GENERAL PUBLIC LICENSE/)
  assert.match(license, /Version 3/)
  assert.match(notice, /RMvdesi\/obsidian-prism/)
  assert.match(notice, /GPL-3\.0/)
  assert.match(thirdParty, /RMvdesi\/obsidian-prism/)
  assert.match(thirdParty, /0DNANCY\/agy-claude-style/)
})

test('Built host index.js registers webserver/index-inject defensively', async () => {
  const hostMod = await import(pathToFileURL(path.join(ROOT, 'index.js')).href)
  assert.equal(hostMod.name, 'ui-obsidian-prism')
  assert.equal(typeof hostMod.apply, 'function')

  const injected = []
  hostMod.apply({
    on(event, handler) {
      if (event === 'webserver/index-inject') handler(injected)
    },
  })
  assert.equal(injected.length, 2)
  assert.equal(injected[0].kind, 'style')
  assert.equal(injected[1].kind, 'script')

  // DSH 0.3.0+ uses `webServer.register(route)` returning a disposer inside `scope.effect`
  const registeredRoutes = []
  let disposedCount = 0
  let effectCleanup = null
  hostMod.apply({
    on() {},
    inject(deps, cb) {
      if (deps.includes('webServer')) {
        cb({
          webServer: {
            register(route) {
              registeredRoutes.push(route)
              return () => { disposedCount += 1 }
            },
          },
          effect(fn) {
            effectCleanup = fn()
          },
        })
      }
    },
  })
  assert.equal(registeredRoutes.length, 1)
  assert.equal(registeredRoutes[0].kind, 'prefix')
  assert.equal(registeredRoutes[0].path, '/api/dsh-obsidian-prism/wallpapers')
  assert.equal(registeredRoutes[0].path.endsWith('/'), false, 'DSH 0.3.0 prefix routes must not end with trailing slash')
  assert.equal(registeredRoutes[0].auth, 'anonymous')
  assert.equal(typeof effectCleanup, 'function')
  effectCleanup()
  assert.equal(disposedCount, 1)

  // Headless host without ctx.on must not throw
  assert.doesNotThrow(() => hostMod.apply({}))
})

test('Built client.js loads via __ModuleLoader__ and passes syntax/zero-innerHTML checks', () => {
  const clientCode = fs.readFileSync(path.join(ROOT, 'client.js'), 'utf8')
  assert.equal(/\binnerHTML\b/.test(clientCode), false, 'Built client.js must not contain innerHTML')

  let loadedModule = null
  const mockWindow = {
    __ModuleLoader__: {
      load(def) {
        loadedModule = def
      },
    },
  }

  const runner = new Function('window', clientCode)
  runner(mockWindow)

  assert.ok(loadedModule, 'Expected __ModuleLoader__.load to be called')
  assert.equal(loadedModule.id, 'dsh-obsidian-prism')
  assert.equal(typeof loadedModule.factory, 'function')

  const plugin = loadedModule.factory(() => null)
  assert.equal(typeof plugin.apply, 'function')
})

test('Built client.js has zero global top-level declarations and coexists with Cyrene in DSH 0.3.0 MainScriptRealm', () => {
  const clientCode = fs.readFileSync(path.join(ROOT, 'client.js'), 'utf8')
  const firstLoaderCall = clientCode.indexOf('window.__ModuleLoader__')
  assert.ok(firstLoaderCall >= 0, 'Expected window.__ModuleLoader__ call')
  const preamble = clientCode.slice(0, firstLoaderCall)
  assert.equal(
    /^\s*(?:const|let|var|class|function)\b/m.test(preamble),
    false,
    'Built client.js must not declare top-level bindings outside window.__ModuleLoader__.load(...)'
  )

  // Simulate DSH 0.3.0 MainScriptRealm loading multiple classic <script> tags into one shared global lexical scope:
  // 1) dsh-theme-cyrene declares top-level `const MODULE_ID = 'dsh-theme-cyrene'`
  // 2) dsh-obsidian-prism/client.js loads immediately after in the same realm
  // 3) dsh-obsidian-prism/client.js is re-evaluated a second time (HMR / dsh-unlag)
  const loaded = []
  const realmCtx = vm.createContext({
    window: {
      __ModuleLoader__: {
        load(def) {
          loaded.push(def)
        },
      },
    },
  })
  vm.runInContext("const MODULE_ID = 'dsh-theme-cyrene'; const VERSION = '0.37.0';", realmCtx, {
    filename: 'dsh-theme-cyrene/client.js',
  })
  assert.doesNotThrow(() => {
    vm.runInContext(clientCode, realmCtx, { filename: 'dsh-obsidian-prism/client.js' })
  })
  assert.doesNotThrow(() => {
    vm.runInContext(clientCode, realmCtx, { filename: 'dsh-obsidian-prism/client.js#reload' })
  })
  assert.equal(loaded.length, 2)
  assert.equal(loaded[0].id, 'dsh-obsidian-prism')
  assert.equal(loaded[1].id, 'dsh-obsidian-prism')
})

test('Built client.js mounts, switches palette live, and tears down losslessly', () => {
  const clientCode = fs.readFileSync(path.join(ROOT, 'client.js'), 'utf8')
  let loadedModule = null

  const createMockNode = (tag) => {
    const attrs = new Map()
    const children = []
    const node = {
      tagName: tag.toUpperCase(),
      id: '',
      className: '',
      textContent: '',
      title: '',
      style: { setProperty() {}, removeProperty() {} },
      parentNode: null,
      children,
      get firstChild() { return children[0] || null },
      get isConnected() { return Boolean(this.parentNode) },
      setAttribute(k, v) { attrs.set(k, String(v)) },
      getAttribute(k) { return attrs.has(k) ? attrs.get(k) : null },
      hasAttribute(k) { return attrs.has(k) },
      removeAttribute(k) { attrs.delete(k) },
      appendChild(child) {
        child.parentNode = this
        children.push(child)
        return child
      },
      insertBefore(child, ref) {
        child.parentNode = this
        const idx = ref ? children.indexOf(ref) : -1
        if (idx >= 0) children.splice(idx, 0, child)
        else children.push(child)
        return child
      },
      removeChild(child) {
        const idx = children.indexOf(child)
        if (idx >= 0) children.splice(idx, 1)
        child.parentNode = null
        return child
      },
      addEventListener() {},
      removeEventListener() {},
      attachShadow() { return createMockNode('shadow-root') },
      querySelector() { return null },
      querySelectorAll() { return [] },
    }
    return node
  }

  const head = createMockNode('head')
  const body = createMockNode('body')
  const docEl = createMockNode('html')
  docEl.appendChild(head)
  docEl.appendChild(body)

  const findById = (root, id) => {
    if (root.id === id) return root
    for (const c of root.children) {
      const hit = findById(c, id)
      if (hit) return hit
    }
    return null
  }

  const storage = new Map()
  const mockDocument = {
    readyState: 'complete',
    documentElement: docEl,
    head,
    body,
    createElement: (tag) => createMockNode(tag),
    createElementNS: (_ns, tag) => createMockNode(tag),
    getElementById: (id) => findById(docEl, id),
    querySelector: () => null,
    querySelectorAll: () => [],
    addEventListener() {},
    removeEventListener() {},
  }
  const mockLocalStorage = {
    getItem: (k) => (storage.has(k) ? storage.get(k) : null),
    setItem: (k, v) => storage.set(k, String(v)),
  }
  const mockWindow = {
    __ModuleLoader__: { load(def) { loadedModule = def } },
    innerWidth: 1280,
    innerHeight: 800,
    devicePixelRatio: 1,
    addEventListener() {},
    removeEventListener() {},
  }

  const runner = new Function('window', 'document', 'localStorage', 'location', 'navigator', clientCode)
  runner(mockWindow, mockDocument, mockLocalStorage, { search: '' }, { language: 'zh-CN' })

  let teardown = null
  const plugin = loadedModule.factory(() => null)
  plugin.apply({
    effect(fn) {
      teardown = fn()
    },
  })

  assert.equal(docEl.getAttribute('data-dsh-prism'), 'on')
  assert.equal(docEl.getAttribute('data-dsh-prism-palette'), 'obsidian')
  assert.equal(docEl.getAttribute('data-dsh-prism-motion'), 'standard')
  assert.equal(docEl.getAttribute('data-dsh-prism-ripple'), 'off')
  assert.equal(docEl.getAttribute('data-dsh-prism-mascot'), 'off')
  assert.equal(docEl.getAttribute('data-dsh-prism-vial'), '1')
  assert.equal(docEl.getAttribute('data-dsh-prism-overview'), 'auto')
  assert.equal(typeof mockWindow.__dshObsidianPrism.springLinear, 'function')
  assert.equal(typeof mockWindow.__dshObsidianPrism.spring, 'function')
  assert.equal(typeof mockWindow.__dshObsidianPrism.sloshVial, 'function')
  assert.ok(findById(docEl, 'dsh-obsidian-prism-styles'), 'Expected injected <style> element')
  assert.equal(findById(docEl, 'dsh-prism-aura'), null, 'Bottom rainbow aura must not be mounted')
  assert.equal(findById(docEl, 'dsh-prism-mascot-stage'), null, 'Mascot stage stays unmounted by default')
  assert.equal(findById(docEl, 'dsh-prism-vial-hud'), null, 'Legacy floating vial HUD retired in favor of inline composer telemetry pill')

  // Switch live to warm + alabaster + motion standard + quad mascots
  mockWindow.__dshObsidianPrism.updateConfig({ palette: 'warm', lightPreset: 'alabaster', accentTone: 'amber', motionLevel: 'standard', rippleMode: 'full', mascot: 'quad' })
  assert.equal(docEl.getAttribute('data-dsh-prism-palette'), 'warm')
  assert.equal(docEl.getAttribute('data-dsh-prism-light'), 'alabaster')
  assert.equal(docEl.getAttribute('data-dsh-prism-accent'), 'amber')
  assert.equal(docEl.getAttribute('data-dsh-prism-motion'), 'standard')
  assert.equal(docEl.getAttribute('data-dsh-prism-ripple'), 'full')
  assert.equal(docEl.getAttribute('data-dsh-prism-mascot'), 'quad')
  assert.ok(findById(docEl, 'dsh-prism-mascot-stage'), 'Expected free-float mascot stage when enabled')

  // Simulate Cordis disposing a stale effect after an in-place hot reload.
  const oldTeardown = teardown
  mockWindow.__dshObsidianPrismOwner.dispose()
  loadedModule.factory(() => null).apply({ effect(fn) { teardown = fn() } })
  oldTeardown()
  assert.ok(mockWindow.__dshObsidianPrismOwner.active)
  assert.ok(findById(docEl, 'dsh-obsidian-prism-styles'))
  assert.equal(docEl.getAttribute('data-dsh-prism'), 'on')

  // Lossless teardown
  assert.equal(typeof teardown, 'function')
  teardown()
  assert.equal(docEl.getAttribute('data-dsh-prism'), null)
  assert.equal(docEl.getAttribute('data-dsh-prism-motion'), null)
  assert.equal(docEl.getAttribute('data-dsh-prism-mascot'), null)
  assert.equal(findById(docEl, 'dsh-obsidian-prism-styles'), null)
  assert.equal(findById(docEl, 'dsh-prism-aura'), null)
  assert.equal(findById(docEl, 'dsh-prism-overview-card'), null)
  assert.equal(findById(docEl, 'dsh-prism-ripple'), null)
  assert.equal(findById(docEl, 'dsh-prism-mascot-stage'), null)
  assert.equal(findById(docEl, 'dsh-prism-vial-hud'), null)
  assert.equal(mockWindow.__dshObsidianPrism, undefined)
})
