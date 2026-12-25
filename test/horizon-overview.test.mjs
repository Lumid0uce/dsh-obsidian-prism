import test from 'node:test'
import assert from 'node:assert/strict'
import { DEFAULT_CONFIG, normalizeConfig, validateEntry } from '../src/shared/config-schema.js'
import {
  collectSessionJobs,
  collectSessionSubagents,
  createOverviewCardController,
  shouldShowOverviewCard,
} from '../src/client/features/overview-card.js'

test('overviewCardMode config schema defaults to auto and validates enum values', () => {
  assert.equal(DEFAULT_CONFIG.overviewCardMode, 'auto')
  assert.equal(validateEntry('overviewCardMode', 'auto'), true)
  assert.equal(validateEntry('overviewCardMode', 'always'), true)
  assert.equal(validateEntry('overviewCardMode', 'off'), true)
  assert.equal(validateEntry('overviewCardMode', 'invalid'), false)
  assert.equal(normalizeConfig({ overviewCardMode: 'always' }).overviewCardMode, 'always')
  assert.equal(normalizeConfig({ overviewCardMode: 'bogus' }).overviewCardMode, 'auto')
})

test('collectSessionSubagents walks lineage and excludes Side: threads', () => {
  const byId = {
    root: { id: 'root', displayTitle: 'Main Chat', running: false },
    c1: { id: 'c1', displayTitle: 'Worker Alpha', origin: 'subagent', parentId: 'root', running: false, updatedAt: 100 },
    c2: { id: 'c2', displayTitle: 'Worker Beta', origin: 'subagent', parentId: 'root', running: true, updatedAt: 50 },
    gc1: { id: 'gc1', displayTitle: 'Grandchild', origin: 'subagent', parentId: 'c1', running: false, updatedAt: 200 },
    side: { id: 'side', displayTitle: 'Side: Quick ask', origin: 'subagent', parentId: 'root', running: false, updatedAt: 300 },
    other: { id: 'other', displayTitle: 'Foreign Worker', origin: 'subagent', parentId: 'someone-else', running: true },
  }
  const res = collectSessionSubagents(byId, 'root')
  assert.equal(res.items.length, 3)
  assert.equal(res.runningCount, 1)
  assert.equal(res.items[0].id, 'c2', 'running subagent should sort first')
  assert.equal(res.items.some((x) => x.id === 'side'), false, 'Side: threads must be excluded')
  assert.equal(res.items.some((x) => x.id === 'other'), false, 'foreign subagents must be excluded')
  assert.equal(res.treeIds.has('gc1'), true)
})

test('collectSessionJobs deduplicates across tree and drops foreign owners', () => {
  const treeIds = new Set(['root', 'c1'])
  const snap = {
    rows: {
      root: [
        { id: 'j1', command: 'npm test', status: 'running', owner: 'root' },
        { id: 'j2', command: 'build', status: 'completed' },
        { id: 'j3', command: 'foreign', status: 'running', owner: 'other-session' },
      ],
      c1: [
        { id: 'j2', command: 'build', status: 'completed' },
        { id: 'j4', command: 'lint', status: 'running', owner: 'c1' },
      ],
    },
  }
  const res = collectSessionJobs(snap, treeIds, { root: { displayTitle: 'Main' }, c1: { displayTitle: 'Sub' } })
  assert.equal(res.items.length, 3)
  assert.equal(res.runningCount, 2)
  assert.equal(res.items.some((x) => x.id === 'j3'), false)
})

test('shouldShowOverviewCard enforces on-demand auto visibility and right-sidebar auto-yield', () => {
  const base = {
    enabled: true,
    mode: 'auto',
    rightSidebarOpen: false,
    viewportWidth: 1440,
    inConversation: true,
    subagentCount: 0,
    taskCount: 0,
    artifactCount: 0,
  }
  assert.equal(shouldShowOverviewCard(base), false, 'plain chat stays hidden in auto mode')
  assert.equal(shouldShowOverviewCard({ ...base, subagentCount: 2 }), true, 'shows when subagents exist')
  assert.equal(shouldShowOverviewCard({ ...base, taskCount: 1 }), true, 'shows when background tasks exist')
  assert.equal(shouldShowOverviewCard({ ...base, artifactCount: 1 }), true, 'shows when artifacts exist')
  assert.equal(shouldShowOverviewCard({ ...base, subagentCount: 2, rightSidebarOpen: true }), false, 'yields when right sidebar is expanded')
  assert.equal(shouldShowOverviewCard({ ...base, subagentCount: 2, nativeSessionPanelOpen: true }), false, 'yields when DSH 0.3.0 native session panel is visible')
  assert.equal(shouldShowOverviewCard({ ...base, subagentCount: 2, viewportWidth: 820 }), false, 'yields on narrow viewports')
  assert.equal(shouldShowOverviewCard({ ...base, mode: 'always' }), true, 'always mode shows even on plain chat')
  assert.equal(shouldShowOverviewCard({ ...base, mode: 'off', subagentCount: 5 }), false, 'off mode stays hidden')
})

test('createOverviewCardController mounts, reacts to subagents, collapses, yields, and tears down cleanly', () => {
  const listeners = new Set()
  let cfg = { ...DEFAULT_CONFIG, enabled: true, overviewCardMode: 'auto', language: 'zh-CN' }
  const store = {
    get: () => cfg,
    subscribe: (fn) => {
      listeners.add(fn)
      return () => listeners.delete(fn)
    },
  }

  const createMockEl = (tag) => {
    const attrs = new Map()
    const evs = new Map()
    const children = []
    return {
      tagName: String(tag).toUpperCase(),
      id: '',
      className: '',
      textContent: '',
      title: '',
      hidden: false,
      style: { top: '', setProperty() {}, removeProperty() {} },
      parentNode: null,
      children,
      get firstChild() { return children[0] || null },
      get isConnected() { return Boolean(this.parentNode) },
      setAttribute(k, v) { attrs.set(k, String(v)) },
      getAttribute(k) { return attrs.has(k) ? attrs.get(k) : null },
      removeAttribute(k) { attrs.delete(k) },
      appendChild(c) { c.parentNode = this; children.push(c); return c },
      removeChild(c) {
        const i = children.indexOf(c)
        if (i >= 0) children.splice(i, 1)
        c.parentNode = null
        return c
      },
      addEventListener(type, fn) { evs.set(type, fn) },
      removeEventListener(type) { evs.delete(type) },
      click() { evs.get('click')?.({ stopPropagation() {} }) },
      getBoundingClientRect: () => ({ width: 20, height: 20, bottom: 44, left: 0, top: 24 }),
      querySelector: () => null,
      querySelectorAll: () => [],
    }
  }

  const body = createMockEl('body')
  let rightExpanded = false
  const prevDoc = globalThis.document
  const prevWin = globalThis.window
  const prevGcs = globalThis.getComputedStyle

  const toggleNode = createMockEl('button')
  toggleNode.parentNode = body

  globalThis.document = {
    body,
    hidden: false,
    createElement: (t) => createMockEl(t),
    createElementNS: (_ns, t) => createMockEl(t),
    addEventListener() {},
    removeEventListener() {},
    querySelector: () => null,
    querySelectorAll: (sel) => {
      if (sel === '[data-sidebar-right-toggle]' && rightExpanded) return [toggleNode]
      return []
    },
  }
  globalThis.window = {
    innerWidth: 1440,
    innerHeight: 900,
    addEventListener() {},
    removeEventListener() {},
    location: { pathname: '', hash: '' },
  }
  globalThis.getComputedStyle = () => ({ display: 'block', visibility: 'visible', opacity: '1' })

  let sessState = { byId: { s1: { id: 's1', displayTitle: 'Chat 1', running: false } } }
  const sessListeners = new Set()
  let registeredSlot = null
  let slotDisposed = false
  const ctx = {
    get(name) {
      if (name === 'sidebarRight') {
        return { mounted: { getSnapshot: () => 's1', subscribe: () => () => {} } }
      }
      if (name === 'sessions') {
        return {
          list: {
            getSnapshot: () => sessState,
            subscribe: (fn) => { sessListeners.add(fn); return () => sessListeners.delete(fn) },
          },
        }
      }
      if (name === 'slots') {
        return {
          inject(slotName, factory) {
            const innerDispose = factory()
            return () => {
              if (typeof innerDispose === 'function') innerDispose()
              slotDisposed = true
            }
          },
          register(opts, Comp) {
            registeredSlot = { opts, Comp }
            return () => { registeredSlot = null }
          },
        }
      }
      return undefined
    },
  }

  let reactState = null
  const mockReact = {
    createElement: (type, props, ...children) => ({ type, props: props || {}, children }),
    useState: (init) => [reactState ?? (typeof init === 'function' ? init() : init), (v) => { reactState = v }],
    useEffect: (fn) => { fn() },
  }

  let ctrl = null
  try {
    ctrl = createOverviewCardController(store, ctx, { React: mockReact })
    const card = body.children.find((n) => n.id === 'dsh-prism-overview-card')
    assert.ok(card, 'Expected #dsh-prism-overview-card to mount in body')
    assert.equal(card.getAttribute('data-visible'), '0', 'Hidden initially on plain session in auto mode')
    assert.ok(registeredSlot, 'Expected header toggle registered in DSH native slot')
    assert.equal(registeredSlot.opts.name, 'conversation.session.header.utilities')
    assert.equal(ctrl.getHeaderState().showButton, false)

    // Spawn a running subagent under s1 -> native header toggle appears (auto mode starts collapsed so it doesn't cover chat)
    sessState = {
      byId: {
        s1: { id: 's1', displayTitle: 'Chat 1', running: true },
        sub1: { id: 'sub1', displayTitle: 'Researcher', origin: 'subagent', parentId: 's1', running: true },
      },
    }
    for (const fn of sessListeners) fn()
    assert.equal(card.getAttribute('data-collapsed'), '1')
    assert.equal(card.getAttribute('data-visible'), '0')
    assert.equal(card.getAttribute('data-running'), '1')
    assert.equal(ctrl.getHeaderState().showButton, true)
    assert.equal(ctrl.getHeaderState().open, false)

    // Click native top-bar toggle button to slide Overview card in from right to left
    reactState = ctrl.getHeaderState()
    const btnClosedVNode = registeredSlot.Comp()
    assert.equal(btnClosedVNode.props['data-op-ov-header-toggle'], '1')
    assert.equal(btnClosedVNode.props['data-active'], '0')
    assert.equal(btnClosedVNode.props['data-running'], '1')
    btnClosedVNode.props.onClick({ stopPropagation() {} })
    assert.equal(card.getAttribute('data-collapsed'), '0')
    assert.equal(card.getAttribute('data-visible'), '1', 'Card slides in from right to left when opened from top bar')
    assert.equal(ctrl.getHeaderState().open, true)

    // Click native top-bar toggle button again to close the Overview card
    reactState = ctrl.getHeaderState()
    const btnOpenVNode = registeredSlot.Comp()
    assert.equal(btnOpenVNode.props['data-active'], '1')
    btnOpenVNode.props.onClick({ stopPropagation() {} })
    assert.equal(card.getAttribute('data-collapsed'), '1')
    assert.equal(card.getAttribute('data-visible'), '0', 'Card slides out to right when closed from top bar')
    assert.equal(ctrl.getHeaderState().showButton, true, 'Top-bar toggle stays visible to reopen card')
    assert.equal(ctrl.getHeaderState().open, false)

    // Reopen before checking right-sidebar auto-yield
    reactState = ctrl.getHeaderState()
    registeredSlot.Comp().props.onClick({ stopPropagation() {} })
    assert.equal(card.getAttribute('data-visible'), '1')

    // Expand right sidebar -> both card and top-bar toggle yield automatically
    rightExpanded = true
    ctrl.refresh()
    assert.equal(card.getAttribute('data-visible'), '0')
    assert.equal(ctrl.getHeaderState().showButton, false)

    // Lossless dispose removes card and unregisters native header slot
    ctrl.dispose()
    assert.equal(body.children.find((n) => n.id === 'dsh-prism-overview-card'), undefined)
    assert.equal(slotDisposed, true)
    assert.equal(registeredSlot, null)
  } finally {
    if (ctrl) {
      try { ctrl.dispose() } catch { /* ignore */ }
    }
    globalThis.document = prevDoc
    globalThis.window = prevWin
    globalThis.getComputedStyle = prevGcs
  }
})
