import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createPrismRimController } from '../src/client/features/prism-rim.js'
import { DEFAULT_CONFIG } from '../src/shared/config-schema.js'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

function makeStore(overrides = {}) {
  let state = { ...DEFAULT_CONFIG, enabled: true, prismRim: true, motionLevel: 'standard', ...overrides }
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

function createFakeDom({ dark = true, wallpaper = true } = {}) {
  const docListeners = new Map()
  const winListeners = new Map()
  const htmlListeners = new Map()
  const rimEvents = []
  let rafQueue = []
  let nextRaf = 1

  const addL = (map, type, fn) => {
    if (!map.has(type)) map.set(type, new Set())
    map.get(type).add(fn)
  }
  const remL = (map, type, fn) => {
    map.get(type)?.delete(fn)
  }
  const fireL = (map, type, ev) => {
    for (const fn of [...(map.get(type) || [])]) fn(ev)
  }

  const makeCtx = () => {
    const ops = { strokes: 0, clears: 0 }
    return {
      ops,
      save() {},
      restore() {},
      beginPath() {},
      closePath() {},
      moveTo() {},
      lineTo() {},
      arcTo() {},
      rect() {},
      clip() {},
      fillRect() {},
      setTransform() {},
      clearRect() { ops.clears += 1 },
      stroke() { ops.strokes += 1 },
      createRadialGradient() { return { addColorStop() {} } },
      createLinearGradient() { return { addColorStop() {} } },
    }
  }

  const makeEl = (tag, opts = {}) => {
    const attrs = new Map()
    const styleProps = new Map()
    let rect = opts.rect || { left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0 }
    const el = {
      nodeType: 1,
      tagName: String(tag).toUpperCase(),
      className: opts.className || '',
      hidden: false,
      isConnected: Boolean(opts.connected),
      parentNode: null,
      parentElement: null,
      children: [],
      style: new Proxy({}, {
        get(_t, k) {
          if (k === 'getPropertyValue') return (p) => styleProps.get(p) || ''
          if (k === 'setProperty') return (p, v) => styleProps.set(p, String(v))
          return styleProps.get(k) || ''
        },
        set(_t, k, v) {
          styleProps.set(k, String(v))
          return true
        },
      }),
      width: 0,
      height: 0,
      _ctx: null,
      get offsetWidth() { return rect.width },
      get offsetHeight() { return rect.height },
      get firstChild() { return el.children[0] || null },
      setRect(r) {
        rect = {
          left: r.left,
          top: r.top,
          width: r.width,
          height: r.height,
          right: r.left + r.width,
          bottom: r.top + r.height,
        }
      },
      getBoundingClientRect: () => rect,
      setAttribute(k, v) { attrs.set(k, String(v)) },
      getAttribute(k) { return attrs.has(k) ? attrs.get(k) : null },
      hasAttribute(k) { return attrs.has(k) },
      removeAttribute(k) { attrs.delete(k) },
      appendChild(child) {
        if (child.parentNode && child.parentNode.removeChild) child.parentNode.removeChild(child)
        child.parentNode = el
        child.parentElement = el
        const setConn = (node, v) => {
          node.isConnected = v
          for (const sub of node.children || []) setConn(sub, v)
        }
        setConn(child, el.isConnected)
        el.children.push(child)
        return child
      },
      insertBefore(child, ref) {
        if (child.parentNode && child.parentNode.removeChild) child.parentNode.removeChild(child)
        child.parentNode = el
        child.parentElement = el
        const setConn = (node, v) => {
          node.isConnected = v
          for (const sub of node.children || []) setConn(sub, v)
        }
        setConn(child, el.isConnected)
        const idx = el.children.indexOf(ref)
        if (idx >= 0) el.children.splice(idx, 0, child)
        else el.children.push(child)
        return child
      },
      removeChild(child) {
        const idx = el.children.indexOf(child)
        if (idx >= 0) el.children.splice(idx, 1)
        child.parentNode = null
        child.parentElement = null
        const setConn = (node, v) => {
          node.isConnected = v
          for (const sub of node.children || []) setConn(sub, v)
        }
        setConn(child, false)
        return child
      },
      remove() {
        if (el.parentNode) el.parentNode.removeChild(el)
      },
      contains(target) {
        if (!target) return false
        let cur = target
        while (cur) {
          if (cur === el) return true
          cur = cur.parentNode || cur.parentElement || null
        }
        return false
      },
      matches(sel) {
        return sel.split(',').map((s) => s.trim()).some((part) => {
          if (part === '[data-composer-card]') return el.hasAttribute('data-composer-card')
          if (part === '[data-question-key] > section') return el.tagName === 'SECTION' && Boolean(el.parentNode?.hasAttribute?.('data-question-key'))
          if (part === '[data-plan-review-key] > section') return el.tagName === 'SECTION' && Boolean(el.parentNode?.hasAttribute?.('data-plan-review-key'))
          if (part === '[data-approval-key] > [class*="_card"]') return el.className.includes('_card') && Boolean(el.parentNode?.hasAttribute?.('data-approval-key'))
          if (part === '[data-trigger-menu]') return el.hasAttribute('data-trigger-menu')
          if (part === '[data-menu-popup]:not([data-op-mp-enhanced="1"])') {
            return el.hasAttribute('data-menu-popup') && el.getAttribute('data-op-mp-enhanced') !== '1'
          }
          if (part === '[data-context-menu]') return el.hasAttribute('data-context-menu')
          if (part === '[class*="_sidebarCol"]') return el.className.includes('_sidebarCol')
          if (part === '[data-dockkit-pane]') return el.hasAttribute('data-dockkit-pane')
          if (part === '[data-dockkit-float]') return el.hasAttribute('data-dockkit-float')
          if (part === '#dsh-prism-overview-card') return el.getAttribute('id') === 'dsh-prism-overview-card'
          if (part === '[data-conversation-header-corner]') return el.hasAttribute('data-conversation-header-corner')
          if (part === '[data-op-ag-utilities="1"]') return el.getAttribute('data-op-ag-utilities') === '1'
          return false
        })
      },
      closest(sel) {
        let cur = el
        while (cur) {
          if (typeof cur.matches === 'function' && cur.matches(sel)) return cur
          cur = cur.parentNode || cur.parentElement || null
        }
        return null
      },
      querySelector(sel) {
        if (sel === ':scope > .op-prism-rim-cv') return el.children.find((c) => c.className === 'op-prism-rim-cv') || null
        if (sel === ':scope > .op-composer-glass-bg') return el.children.find((c) => c.className === 'op-composer-glass-bg') || null
        return null
      },
      getContext() {
        if (!el._ctx) el._ctx = makeCtx()
        return el._ctx
      },
    }
    if (opts.attrs) {
      for (const [k, v] of Object.entries(opts.attrs)) el.setAttribute(k, v)
    }
    return el
  }

  const html = makeEl('html', { connected: true })
  html.addEventListener = (type, fn) => addL(htmlListeners, type, fn)
  html.removeEventListener = (type, fn) => remL(htmlListeners, type, fn)
  if (wallpaper) {
    html.setAttribute('data-dsh-prism-wallpaper', 'on')
    html.setAttribute('data-dsh-prism-wp-tint', '1')
    html.setAttribute('data-dsh-prism-wp-brand', '1')
    html.style.setProperty('--op-wp-glow-0', '#E88AC8')
    html.style.setProperty('--op-wp-glow-1', '#A98BE8')
    html.style.setProperty('--op-wp-glow-2', '#F497B6')
  }

  const body = makeEl('body', { connected: true })
  if (dark) body.setAttribute('data-ds-dark-theme', '')
  html.appendChild(body)

  const allNodes = (root) => {
    const out = []
    for (const c of root.children) {
      out.push(c)
      out.push(...allNodes(c))
    }
    return out
  }

  const doc = {
    hidden: false,
    activeElement: null,
    documentElement: html,
    body,
    createElement: (tag) => makeEl(tag),
    querySelector: (sel) => allNodes(body).find((n) => n.matches(sel)) || null,
    querySelectorAll: (sel) => allNodes(body).filter((n) => n.matches(sel)),
    addEventListener: (type, fn) => addL(docListeners, type, fn),
    removeEventListener: (type, fn) => remL(docListeners, type, fn),
  }

  const win = {
    innerWidth: 1920,
    innerHeight: 1080,
    devicePixelRatio: 1,
    __dshPrismModelMenuOpen: false,
    matchMedia: () => ({ matches: false }),
    addEventListener: (type, fn) => addL(winListeners, type, fn),
    removeEventListener: (type, fn) => remL(winListeners, type, fn),
    dispatchEvent(ev) {
      if (ev?.type === 'dsh-prism-rim-light') rimEvents.push(ev.detail)
      return true
    },
  }

  const flushRaf = () => {
    const q = rafQueue
    rafQueue = []
    for (const item of q) {
      if (!item.cancelled) item.cb(Date.now())
    }
  }

  const env = {
    doc,
    win,
    html,
    body,
    rimEvents,
    makeEl,
    flushRaf,
    fireDoc: (type, ev) => fireL(docListeners, type, ev),
    fireWin: (type, ev) => fireL(winListeners, type, ev),
    fireHtml: (type, ev) => fireL(htmlListeners, type, ev),
    install() {
      const prev = {
        document: globalThis.document,
        window: globalThis.window,
        requestAnimationFrame: globalThis.requestAnimationFrame,
        cancelAnimationFrame: globalThis.cancelAnimationFrame,
        getComputedStyle: globalThis.getComputedStyle,
        CustomEvent: globalThis.CustomEvent,
      }
      globalThis.document = doc
      globalThis.window = win
      globalThis.requestAnimationFrame = (cb) => {
        const id = nextRaf++
        rafQueue.push({ id, cb, cancelled: false })
        return id
      }
      globalThis.cancelAnimationFrame = (id) => {
        const item = rafQueue.find((x) => x.id === id)
        if (item) item.cancelled = true
      }
      globalThis.getComputedStyle = () => ({
        borderTopLeftRadius: '14px',
        borderTopWidth: '1px',
        getPropertyValue: () => '',
      })
      globalThis.CustomEvent = class FakeCustomEvent {
        constructor(type, init) {
          this.type = type
          this.detail = init?.detail
        }
      }
      return () => {
        globalThis.document = prev.document
        globalThis.window = prev.window
        globalThis.requestAnimationFrame = prev.requestAnimationFrame
        globalThis.cancelAnimationFrame = prev.cancelAnimationFrame
        globalThis.getComputedStyle = prev.getComputedStyle
        globalThis.CustomEvent = prev.CustomEvent
      }
    },
  }
  return env
}

function getRimCanvas(host) {
  return host.children.find((c) => c.className === 'op-prism-rim-cv') || null
}

function isRimLit(host) {
  const cv = getRimCanvas(host)
  return Boolean(cv && cv.style.display === 'block' && cv._ctx && cv._ctx.ops.strokes > 0)
}

test('prism-rim: top-right menu & wallpaper composer stay unlit when mouse is not hovering them', async () => {
  const env = createFakeDom({ dark: true, wallpaper: true })
  const restore = env.install()
  let ctrl = null
  try {
    const composer = env.makeEl('div', {
      attrs: { 'data-composer-card': '' },
      rect: { left: 560, top: 920, width: 800, height: 110 },
    })
    const editor = env.makeEl('div', { attrs: { contenteditable: 'true' } })
    composer.appendChild(editor)
    env.body.appendChild(composer)

    const headerCorner = env.makeEl('div', {
      attrs: { 'data-conversation-header-corner': '' },
      rect: { left: 1840, top: 32, width: 56, height: 28 },
    })
    const moreBtn = env.makeEl('button', {
      rect: { left: 1860, top: 32, width: 28, height: 28 },
    })
    headerCorner.appendChild(moreBtn)
    env.body.appendChild(headerCorner)

    // Even if composer starts focused with wallpaper active, zero resting glow before pointer approaches
    env.doc.activeElement = editor
    ctrl = createPrismRimController(makeStore())
    env.flushRaf()
    assert.equal(isRimLit(composer), false, 'Composer must not show resting rim glow before pointer moves near it')

    // User moves pointer to top-right `...` trigger button and clicks to open dropdown menu below it
    env.fireDoc('pointermove', { clientX: 1874, clientY: 46, target: moreBtn })
    env.flushRaf()
    assert.equal(isRimLit(composer), false, 'Composer must stay unlit when pointer is at top-right header')

    const menu = env.makeEl('div', {
      attrs: { 'data-menu-popup': '' },
      rect: { left: 1700, top: 64, width: 204, height: 184 },
    })
    const menuItem = env.makeEl('button', {
      rect: { left: 1708, top: 72, width: 188, height: 32 },
    })
    menu.appendChild(menuItem)
    env.body.appendChild(menu)

    env.fireDoc('click', { target: moreBtn })
    await new Promise((r) => setTimeout(r, 55))
    env.flushRaf()

    assert.equal(isRimLit(menu), false, 'Top-right dropdown menu must NOT glow right after clicking trigger button before pointer enters menu')
    assert.equal(isRimLit(composer), false, 'Composer must remain unlit over wallpaper while top-right menu is open')

    // User moves pointer elsewhere in chat (far from both menu and composer)
    const chatPane = env.makeEl('div', { rect: { left: 300, top: 100, width: 1200, height: 700 } })
    env.body.appendChild(chatPane)
    env.fireDoc('pointermove', { clientX: 1000, clientY: 420, target: chatPane })
    env.flushRaf()
    assert.equal(isRimLit(menu), false, 'Menu must stay unlit when pointer moves in chat area')
    assert.equal(isRimLit(composer), false, 'Composer must stay unlit when pointer is >120px away')

    // User moves pointer directly onto an item inside the top-right dropdown menu -> menu lights up!
    env.fireDoc('pointermove', { clientX: 1780, clientY: 88, target: menuItem })
    env.flushRaf()
    assert.equal(isRimLit(menu), true, 'Menu must illuminate when pointer actively hovers inside it')

    // User moves pointer off the menu back onto the header button -> menu clears immediately!
    env.fireDoc('pointermove', { clientX: 1874, clientY: 46, target: moreBtn })
    env.flushRaf()
    assert.equal(isRimLit(menu), false, 'Menu rim must clear immediately after pointer leaves menu')
  } finally {
    ctrl?.dispose()
    restore()
  }
})

test('prism-rim: menu opening directly under a parked cursor never pre-lights until pointer moves inside it', async () => {
  const env = createFakeDom({ dark: true, wallpaper: true })
  const restore = env.install()
  let ctrl = null
  try {
    const chatPane = env.makeEl('div', { rect: { left: 260, top: 60, width: 1200, height: 800 } })
    env.body.appendChild(chatPane)

    ctrl = createPrismRimController(makeStore())

    // Pointer parked in the middle of chat
    env.fireDoc('pointermove', { clientX: 640, clientY: 640, target: chatPane })
    env.flushRaf()

    // Trigger menu (`/` or right-click context menu) opens covering (640, 640) while cursor hasn't moved onto it
    const triggerMenu = env.makeEl('div', {
      attrs: { 'data-trigger-menu': '' },
      rect: { left: 560, top: 560, width: 320, height: 220 },
    })
    const opt = env.makeEl('button', { rect: { left: 568, top: 580, width: 304, height: 32 } })
    triggerMenu.appendChild(opt)
    env.body.appendChild(triggerMenu)

    env.fireDoc('keydown', { key: '/', target: chatPane })
    await new Promise((r) => setTimeout(r, 55))
    env.flushRaf()

    assert.equal(isRimLit(triggerMenu), false, 'Newly opened trigger/context menu must not pre-light under an unmoved cursor')

    // Once user actually moves pointer over an option inside the menu, it illuminates
    env.fireDoc('pointermove', { clientX: 648, clientY: 600, target: opt })
    env.flushRaf()
    assert.equal(isRimLit(triggerMenu), true, 'Trigger menu illuminates once pointer moves inside it')

    // Leaving window via mouseout (relatedTarget === null) or blur clears immediately
    env.fireDoc('mouseout', { relatedTarget: null })
    assert.equal(isRimLit(triggerMenu), false, 'Window mouseout must clear menu rim immediately')
  } finally {
    ctrl?.dispose()
    restore()
  }
})

test('prism-rim: composer illuminates on near-field approach, yields to hovered trigger menu & foreign sidebars, and clears on leave/blur', () => {
  const env = createFakeDom({ dark: true, wallpaper: true })
  const restore = env.install()
  let ctrl = null
  try {
    const sidebar = env.makeEl('div', {
      className: 'abc_sidebarCol',
      rect: { left: 0, top: 0, width: 240, height: 1080 },
    })
    const sidebarItem = env.makeEl('button', { rect: { left: 10, top: 940, width: 220, height: 32 } })
    sidebar.appendChild(sidebarItem)
    env.body.appendChild(sidebar)

    const composer = env.makeEl('div', {
      attrs: { 'data-composer-card': '' },
      rect: { left: 280, top: 920, width: 760, height: 110 },
    })
    const triggerMenu = env.makeEl('div', {
      attrs: { 'data-trigger-menu': '' },
      rect: { left: 280, top: 720, width: 320, height: 192 },
    })
    const triggerOpt = env.makeEl('button', { rect: { left: 288, top: 870, width: 300, height: 30 } })
    triggerMenu.appendChild(triggerOpt)
    composer.appendChild(triggerMenu)
    env.body.appendChild(composer)

    ctrl = createPrismRimController(makeStore())

    // Hovering left sidebar (even though within 120px horizontally of composer) must not bleed onto composer
    env.fireDoc('pointermove', { clientX: 220, clientY: 960, target: sidebarItem })
    env.flushRaf()
    assert.equal(isRimLit(composer), false, 'Pointer on left sidebar must not bleed prism rim onto composer')

    // Approaching composer in conversation area (50px above top edge) -> lights composer cleanly
    const conv = env.makeEl('div', { rect: { left: 250, top: 0, width: 1200, height: 1080 } })
    env.body.appendChild(conv)
    env.fireDoc('pointermove', { clientX: 600, clientY: 870, target: conv })
    env.flushRaf()
    assert.equal(isRimLit(composer), true, 'Composer illuminates smoothly within near-field reach')
    assert.equal(isRimLit(triggerMenu), false, 'Trigger menu stays unlit while pointer is outside it')

    // Moving directly into trigger menu -> trigger menu lights up, composer underneath yields (no double glow)
    env.fireDoc('pointermove', { clientX: 340, clientY: 885, target: triggerOpt })
    env.flushRaf()
    assert.equal(isRimLit(triggerMenu), true, 'Hovered trigger menu illuminates')
    assert.equal(isRimLit(composer), false, 'Composer yields while pointer hovers its trigger menu')

    // Blur clears everything even without pointerleave
    env.fireWin('blur', {})
    assert.equal(isRimLit(triggerMenu), false, 'Window blur must clear active rim')
    assert.equal(isRimLit(composer), false, 'Window blur must keep composer rim cleared')
  } finally {
    ctrl?.dispose()
    restore()
  }
})

test('prism-rim: docked subagent composer illuminates only inside its own pane and never bleeds onto main composer', () => {
  const env = createFakeDom({ dark: true, wallpaper: true })
  const restore = env.install()
  let ctrl = null
  try {
    const mainConv = env.makeEl('div', { rect: { left: 260, top: 0, width: 820, height: 1080 } })
    const mainComposer = env.makeEl('div', {
      attrs: { 'data-composer-card': '' },
      rect: { left: 320, top: 920, width: 700, height: 110 },
    })
    mainConv.appendChild(mainComposer)
    env.body.appendChild(mainConv)

    const rightPanel = env.makeEl('div', {
      attrs: { 'data-sidebar-right-panel': 'dock', 'data-sidebar-right-open': '' },
      rect: { left: 1080, top: 0, width: 420, height: 1080 },
    })
    const dockPane = env.makeEl('div', {
      attrs: { 'data-dockkit-pane': 'pane-sub' },
      rect: { left: 1080, top: 0, width: 420, height: 1080 },
    })
    const subComposer = env.makeEl('div', {
      attrs: { 'data-composer-card': '' },
      rect: { left: 1096, top: 920, width: 388, height: 110 },
    })
    dockPane.appendChild(subComposer)
    rightPanel.appendChild(dockPane)
    env.body.appendChild(rightPanel)

    ctrl = createPrismRimController(makeStore())

    // Hovering inside the docked subagent pane near its composer lights subagent composer ONLY
    env.fireDoc('pointermove', { clientX: 1140, clientY: 960, target: subComposer })
    env.flushRaf()
    assert.equal(isRimLit(subComposer), true, 'Subagent composer illuminates when pointer hovers inside its own pane')
    assert.equal(isRimLit(mainComposer), false, 'Main composer stays dark while pointer is inside right-sidebar pane')
    assert.equal(env.rimEvents[env.rimEvents.length - 1]?.cardEl, subComposer, 'Rim light event targets the hovered subagent card')

    // Hovering inside the main conversation near main composer lights main composer ONLY
    env.fireDoc('pointermove', { clientX: 980, clientY: 960, target: mainComposer })
    env.flushRaf()
    assert.equal(isRimLit(mainComposer), true, 'Main composer illuminates when hovered in main conversation')
    assert.equal(isRimLit(subComposer), false, 'Subagent composer does not bleed glow when pointer is in main conversation')
    assert.equal(env.rimEvents[env.rimEvents.length - 1]?.cardEl, mainComposer, 'Rim light event targets the hovered main card')
  } finally {
    ctrl?.dispose()
    restore()
  }
})

test('question composer takeover card illuminates prism rim on pointer hover and disposes cleanly', () => {
  const env = createFakeDom({ dark: true, wallpaper: true })
  const restore = env.install()
  let ctrl
  try {
    const frame = env.makeEl('div', {
      attrs: { 'data-question-key': 'q-1' },
      rect: { left: 260, top: 620, width: 760, height: 320 },
    })
    const card = env.makeEl('section', {
      className: 'wnLwla_card',
      rect: { left: 276, top: 626, width: 728, height: 304 },
    })
    frame.appendChild(card)
    env.body.appendChild(frame)

    ctrl = createPrismRimController(makeStore())

    // Resting before pointer arrival: zero canvas lit
    assert.equal(isRimLit(card), false)

    // Pointer hovers question card: illuminates with kind="takeover" (inset: 0, zero clipping) and emits no mascot event
    env.fireDoc('pointermove', { clientX: 520, clientY: 740, target: card })
    env.flushRaf()
    assert.equal(isRimLit(card), true, 'Question card must illuminate optical prism rim when hovered')
    const cv = card.querySelector(':scope > .op-prism-rim-cv')
    assert.equal(cv?.getAttribute('data-op-rim-kind'), 'takeover')
    assert.equal(env.rimEvents.filter((e) => e.active).length, 0, 'Takeover card should not emit composer mascot light events')

    // Dispose tears down canvas and marker attribute cleanly
    ctrl.dispose()
    ctrl = null
    assert.equal(card.querySelector(':scope > .op-prism-rim-cv'), null)
    assert.equal(card.hasAttribute('data-op-prism-cv'), false)
  } finally {
    ctrl?.dispose()
    restore()
  }
})

test('static contracts: overview-card.css hides .op-ov-rim when not hovered/visible and prism-rim has zero resting ribbon', () => {
  const ovCss = fs.readFileSync(path.join(ROOT, 'src/client/styles/overview-card.css'), 'utf8')
  const rimJs = fs.readFileSync(path.join(ROOT, 'src/client/features/prism-rim.js'), 'utf8')

  assert.equal(ovCss.replace(/\/\*[\s\S]*?\*\//g, '').includes(':' + 'has('), false, 'overview-card.css must contain zero relational pseudo-classes')
  assert.match(ovCss, /#dsh-prism-overview-card:not\(:hover\)\s*>\s*\.op-ov-rim/)
  assert.match(ovCss, /#dsh-prism-overview-card\[data-visible="0"\]\s*>\s*\.op-ov-rim/)
  assert.match(ovCss, /#dsh-prism-overview-card\[data-collision="1"\]\s*>\s*\.op-ov-rim/)

  assert.equal(new RegExp('\\b' + 'inner' + 'HTML\\b').test(rimJs), false, 'prism-rim.js must contain zero unsafe HTML assignment')
  assert.equal(rimJs.includes('restingWallpaperComposer'), false, 'prism-rim.js must not paint resting wallpaper rim when pointer is away')
  assert.equal(rimJs.includes('paintFocusSpectralRibbon'), false, 'prism-rim.js must not paint unconditional resting spectral ribbons on menus or composer')
})
