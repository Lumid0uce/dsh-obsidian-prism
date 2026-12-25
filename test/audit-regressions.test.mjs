import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'

import { attachSettingsRows } from '../src/client/settings-rows.js'
import { attachModelPickerController } from '../src/client/features/model-picker.js'
import { attachSessionTelemetryController, extractSessionMetrics } from '../src/client/features/session-telemetry.js'
import { analyzePluginConflicts } from '../src/client/features/conflict-guard.js'
import { createOverviewCardController } from '../src/client/features/overview-card.js'
import { evaluateContextGuard } from '../src/client/features/session-guards.js'
import { evaluateBatterySaving } from '../src/client/features/ux-enhancements.js'
import { DEFAULT_CONFIG } from '../src/shared/config-schema.js'

const ROOT = path.resolve(import.meta.dirname, '..')

function makeMockStore(overrides = {}) {
  let state = { ...DEFAULT_CONFIG, ...overrides }
  const subs = new Set()
  return {
    get: () => state,
    update(patch) {
      state = { ...state, ...patch }
      for (const fn of subs) fn(state)
    },
    subscribe(fn) {
      subs.add(fn)
      return () => subs.delete(fn)
    },
  }
}

const fakeReact = {
  createElement: (type, props, ...children) => ({ type, props, children }),
  useRef: (v) => ({ current: v }),
  useState: (init) => [typeof init === 'function' ? init() : init, () => {}],
  useEffect: () => {},
  useCallback: (fn) => fn,
}

test('settings-rows prefers DSH 0.3.0 display group without duplicates and disposes cleanly', () => {
  const active = new Map()
  const injectDisposed = []
  const registerDisposed = []

  const slots = {
    inject(slotName, fn) {
      const cleanup = fn()
      return () => {
        injectDisposed.push(slotName)
        if (typeof cleanup === 'function') cleanup()
      }
    },
    register(opts, comp) {
      const key = `${opts.name}:${opts.id}`
      active.set(key, comp)
      return () => {
        active.delete(key)
        registerDisposed.push(key)
      }
    },
  }

  const dispose = attachSettingsRows({ slots }, fakeReact, makeMockStore(), { open() {} })
  // Only DSH 0.3.0 Display group rows should remain active (legacy fallback must yield)
  assert.equal(active.size, 3)
  assert.ok(active.has('settings.general.group.display.item:dsh-prism-master'))
  assert.ok(active.has('settings.general.group.display.item:dsh-prism-palette'))
  assert.ok(active.has('settings.general.group.display.item:dsh-prism-light-preset'))

  dispose()
  assert.equal(active.size, 0)
  assert.ok(injectDisposed.includes('settings.general.group.display.item'))
  assert.ok(registerDisposed.includes('settings.general.group.display.item:dsh-prism-master'))
})

test('settings-rows falls back to settings.general.item on DSH 0.2.x when display group is absent', () => {
  const active = new Map()
  const slots = {
    inject(slotName, fn) {
      if (slotName === 'settings.general.group.display.item') return () => {}
      const cleanup = fn()
      return () => { if (typeof cleanup === 'function') cleanup() }
    },
    register(opts, comp) {
      const key = `${opts.name}:${opts.id}`
      active.set(key, comp)
      return () => active.delete(key)
    },
  }

  const dispose = attachSettingsRows({ slots }, fakeReact, makeMockStore(), { open() {} })
  assert.equal(active.size, 3)
  assert.ok(active.has('settings.general.item:dsh-prism-master'))
  dispose()
  assert.equal(active.size, 0)
})

test('model-picker injects only [slots, modelDirectories] and disposes cleanly', () => {
  const injectedDeps = []
  let injectCancelled = false
  let slotCancelled = false

  const childScope = {
    slots: {
      inject(_name, fn) {
        fn()
        return () => { slotCancelled = true }
      },
      register: () => () => {},
    },
    modelDirectories: { directoryFor: () => ({}) },
  }

  const ctx = {
    inject(deps, cb) {
      injectedDeps.push(...deps)
      cb(childScope)
      return () => { injectCancelled = true }
    },
  }

  const dispose = attachModelPickerController(ctx, fakeReact, makeMockStore())
  assert.deepEqual(injectedDeps, ['slots', 'modelDirectories'])
  dispose()
  assert.equal(injectCancelled, true)
  assert.equal(slotCancelled, true)
})

test('session-telemetry extracts DSH 0.3.0 sessionStats and disposes Cordis registrations cleanly', () => {
  const m = extractSessionMetrics({
    displayTitle: 'Audit Test',
    running: false,
    projectionValues: {
      contextPressure: { projectedTokens: 48000, contextWindow: 200000 },
      tokenUsage: { uncachedInputTokens: 10000, cacheReadTokens: 30000, cacheWriteTokens: 0, outputTokens: 2000 },
      sessionStats: { turns: 5, steps: 14, llmMs: 12000, toolMs: 3000, ttftMs: 1500, ttftSteps: 5, decodeMs: 8000, decodeTokens: 2000 },
    },
  })
  assert.equal(m.turns, 5)
  assert.equal(m.steps, 14)
  assert.equal(m.tps, 250)

  let slotCancelled = false
  let injectCancelled = false
  const ctx = {
    inject(_deps, cb) {
      cb({
        slots: {
          inject(_name, fn) {
            fn()
            return () => { slotCancelled = true }
          },
          register: () => () => {},
        },
      })
      return () => { injectCancelled = true }
    },
  }
  const dispose = attachSessionTelemetryController(ctx, fakeReact, makeMockStore())
  dispose()
  assert.equal(slotCancelled, true)
  assert.equal(injectCancelled, true)
})

test('conflict-guard never flags official @deepseek-ai or dsh-client-ui core theme styles as third-party themes', () => {
  const coreCss = `
    :root {
      --dsw-alias-bg-base: #121212;
      --dsw-alias-label-primary: #ffffff;
      --dsw-alias-brand-primary: #4d6bfe;
      --dsw-specific-sidebar-fill: #181818;
    }
  `
  const report = analyzePluginConflicts({
    styles: [
      { id: '', pluginCss: '@deepseek-ai/dsh-client-ui-theme', text: coreCss },
      { id: 'dsh-client-ui-theme-tokens', pluginCss: '', text: coreCss },
    ],
  }, { enabled: true, conflictMode: 'smart', palette: 'obsidian' })

  assert.equal(report.hasExternalTheme, false)
  assert.equal(report.count, 0)
  assert.equal(report.warningCount, 0)
})

test('overview-card yields when DSH 0.3.0 DockKit boolean data-sidebar-right-open attribute is present', () => {
  const attrs = new Map()
  const makeNode = (tag) => ({
    tagName: tag.toUpperCase(),
    nodeType: 1,
    isConnected: true,
    style: { setProperty() {}, removeProperty() {} },
    className: '',
    textContent: '',
    hidden: false,
    children: [],
    parentNode: null,
    _attrs: new Map(),
    appendChild(c) { c.parentNode = this; this.children.push(c); return c },
    removeChild(c) { const i = this.children.indexOf(c); if (i >= 0) this.children.splice(i, 1); c.parentNode = null },
    get firstChild() { return this.children[0] || null },
    setAttribute(k, v) { this._attrs.set(k, String(v)) },
    getAttribute(k) { return this._attrs.has(k) ? this._attrs.get(k) : null },
    removeAttribute(k) { this._attrs.delete(k) },
    addEventListener() {},
    removeEventListener() {},
    getBoundingClientRect: () => ({ top: 0, left: 0, right: 320, bottom: 800, width: 320, height: 800 }),
  })

  const rightPanel = makeNode('div')
  rightPanel.setAttribute('data-sidebar-right-open', '') // React boolean attribute renders as ""

  const prevDoc = globalThis.document
  const prevWin = globalThis.window
  const body = makeNode('body')
  globalThis.window = { innerWidth: 1440, addEventListener() {}, removeEventListener() {}, location: { pathname: '/', hash: '' } }
  globalThis.document = {
    hidden: false,
    body,
    documentElement: makeNode('html'),
    createElement: makeNode,
    createElementNS: (_ns, t) => makeNode(t),
    getElementById: () => null,
    querySelector: () => null,
    querySelectorAll: (sel) => (sel === '[data-sidebar-right-open]' ? [rightPanel] : []),
    addEventListener() {},
    removeEventListener() {},
  }

  let ctrl = null
  try {
    ctrl = createOverviewCardController(makeMockStore({ overviewCardMode: 'always' }), {
      get: (name) => {
        if (name === 'sidebarRight') return { mounted: { getSnapshot: () => 'sess-1', subscribe: () => () => {} } }
        if (name === 'sessions') return { list: { getSnapshot: () => ({ byId: { 'sess-1': { id: 'sess-1' } } }), subscribe: () => () => {} } }
        return undefined
      },
    })
    assert.equal(ctrl.getHeaderState().showButton, false, 'Overview card must yield when data-sidebar-right-open="" is active')
    assert.equal(attrs.size, 0)
  } finally {
    if (ctrl) ctrl.dispose()
    globalThis.document = prevDoc
    globalThis.window = prevWin
  }
})

test('CSS contracts enforce DSH 0.3.0 z-index, superellipse round safety, elevation hairline, and composer card target', () => {
  const telemetryCss = fs.readFileSync(path.join(ROOT, 'src/client/styles/telemetry.css'), 'utf8')
  const workbenchCss = fs.readFileSync(path.join(ROOT, 'src/client/styles/workbench.css'), 'utf8')
  const tokensCss = fs.readFileSync(path.join(ROOT, 'src/client/styles/tokens.css'), 'utf8')
  const motionCss = fs.readFileSync(path.join(ROOT, 'src/client/styles/motion.css'), 'utf8')

  const zMatch = /#dsh-prism-pulse-popover\s*\{[^}]*z-index:\s*(\d+)/.exec(telemetryCss)
  assert.ok(zMatch && Number(zMatch[1]) >= 1100, '#dsh-prism-pulse-popover z-index must be >= 1100 for DSH 0.3.0')

  assert.match(workbenchCss, /\.op-code-fold-btn\s*\{[^}]*corner-shape:\s*round\s*!important/s)
  assert.match(workbenchCss, /\[data-dsh-prism-studio-composer="1"\]\s*\[data-composer-card\]/)
  assert.match(motionCss, /#dsh-prism-caret\s*\{[^}]*corner-shape:\s*round\s*!important/s)
  assert.match(tokensCss, /--dsw-elevation-panel:\s*0 0 0 0\.5px var\(--dsw-elevation-stroke-color\)/)
})

test('preview.28 regressions: overview artifact SVG sizing, external code-fold mount, and zero body characterData observer', () => {
  const ovJs = fs.readFileSync(path.join(ROOT, 'src/client/features/overview-card.js'), 'utf8')
  const ovCss = fs.readFileSync(path.join(ROOT, 'src/client/styles/overview-card.css'), 'utf8')
  const wbJs = fs.readFileSync(path.join(ROOT, 'src/client/features/workbench-enhancer.js'), 'utf8')
  const surfCss = fs.readFileSync(path.join(ROOT, 'src/client/styles/surfaces.css'), 'utf8')

  assert.match(ovJs, /svg\.setAttribute\('width',\s*String\(size\)\)/)
  assert.match(ovJs, /svg\.setAttribute\('height',\s*String\(size\)\)/)
  assert.equal(/querySelectorAll\([^)]*\[data-changed-files\]/.test(ovJs), false, 'Edit summary bars must not pollute artifact list')
  assert.match(ovCss, /\.op-ov-item\s*>\s*svg\.op-ov-ico/)
  assert.equal(/pre\.appendChild\(btn\)/.test(wbJs), false, 'Code fold button must never be appended inside <pre>')
  assert.equal(/observer\.observe\(document\.body,\s*\{[^}]*characterData:\s*true/s.test(wbJs), false, 'Must not observe characterData on document.body')
  assert.match(surfCss, /\[data-row-key\]\[class\*="_selected_"\]/)
})

test('preview.109 hardening: built client.js has zero duplicate factory-scope function declarations', () => {
  const clientCode = fs.readFileSync(path.join(ROOT, 'client.js'), 'utf8')
  const fnMap = new Map()
  let curMod = '(header)'
  for (const [idx, line] of clientCode.split(/\r?\n/).entries()) {
    const modM = line.match(/^\s*\/\/ === (src\/.+?) ===/)
    if (modM) { curMod = modM[1]; continue }
    const fnM = line.match(/^(?:async\s+)?function\s+([A-Za-z_$][\w$]*)\s*\(/)
    if (fnM) {
      const name = fnM[1]
      if (!fnMap.has(name)) fnMap.set(name, [])
      fnMap.get(name).push(`${curMod}:L${idx + 1}`)
    }
  }
  const collisions = [...fnMap.entries()].filter(([, locs]) => locs.length > 1)
  assert.deepEqual(collisions, [], `Duplicate factory-scope functions found: ${JSON.stringify(collisions)}`)
})

test('preview.109 hardening: custom contextGuardThreshold and batterySaver boundaries (zero-dep)', () => {
  const dismissed = new Set(['s-dismissed'])
  for (const [threshold, below, at] of [
    [75, 0.749, 0.75],
    [82, 0.819, 0.82],
    [85, 0.849, 0.85],
    [90, 0.899, 0.90],
  ]) {
    assert.equal(evaluateContextGuard({ enabled: true, contextGuard: true, sessionId: 's1', usedFraction: below, threshold, dismissedSessions: dismissed }), false)
    assert.equal(evaluateContextGuard({ enabled: true, contextGuard: true, sessionId: 's1', usedFraction: at, threshold, dismissedSessions: dismissed }), true)
  }
  assert.equal(evaluateContextGuard({ enabled: true, contextGuard: true, sessionId: 's-dismissed', usedFraction: 0.95, threshold: 75, dismissedSessions: dismissed }), false)
  assert.equal(evaluateContextGuard({ enabled: true, contextGuard: false, sessionId: 's1', usedFraction: 0.95, threshold: 75, dismissedSessions: dismissed }), false)

  assert.equal(evaluateBatterySaving({ enabled: true, batterySaver: true, charging: false, level: 0.36 }), false)
  assert.equal(evaluateBatterySaving({ enabled: true, batterySaver: true, charging: false, level: 0.35 }), true)
  assert.equal(evaluateBatterySaving({ enabled: true, batterySaver: true, charging: true, level: 0.2 }), false)
  assert.equal(evaluateBatterySaving({ enabled: true, batterySaver: true, charging: false, level: Number.NaN }), true)
  assert.equal(evaluateBatterySaving({ enabled: true, batterySaver: false, charging: false, level: 0.1 }), false)
})
