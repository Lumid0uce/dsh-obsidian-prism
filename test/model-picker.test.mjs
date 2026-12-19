import test from 'node:test'
import assert from 'node:assert/strict'
import {
  detectModelBrand,
  detectExternalEffortSlider,
  isOffEffortLevel,
  resolveEffortTierKey,
  computeSliderVisuals,
  flattenModelSnapshot,
  filterModels,
  createSessionModelPickerBridge,
} from '../src/client/features/model-picker.js'
import {
  resolveSliderTheme,
  usesCanvasFxTheme,
  paintThemedSliderCanvas,
} from '../src/client/features/slider-themes.js'
import { DEFAULT_CONFIG } from '../src/shared/config-schema.js'

// Minimal DOM stub for deterministic headless testing (zero external deps)
function createMockElement(tag, ownerDoc) {
  const attrs = new Map()
  const listeners = new Map()
  const children = []
  const styleProps = {}
  const el = {
    nodeType: 1,
    tagName: String(tag).toUpperCase(),
    ownerDocument: ownerDoc,
    parentNode: null,
    children,
    childNodes: children,
    className: '',
    _text: '',
    style: new Proxy(styleProps, {
      get(target, prop) {
        if (prop === 'setProperty') return (k, v) => { target[k] = String(v) }
        if (prop === 'removeProperty') return (k) => { delete target[k] }
        return target[prop] ?? ''
      },
      set(target, prop, val) {
        target[prop] = val
        return true
      },
    }),
    classList: {
      contains(cls) {
        return String(el.className || '').split(/\s+/).includes(cls)
      },
    },
    get firstChild() { return children[0] || null },
    get textContent() {
      if (children.length === 0) return el._text
      return el._text + children.map((c) => c.textContent).join('')
    },
    set textContent(v) {
      el._text = String(v)
      children.length = 0
    },
    setAttribute(k, v) { attrs.set(k, String(v)) },
    getAttribute(k) { return attrs.has(k) ? attrs.get(k) : null },
    removeAttribute(k) { attrs.delete(k) },
    appendChild(child) {
      if (child.parentNode) child.parentNode.removeChild(child)
      child.parentNode = el
      children.push(child)
      return child
    },
    insertBefore(child, ref) {
      if (child.parentNode) child.parentNode.removeChild(child)
      child.parentNode = el
      const idx = ref ? children.indexOf(ref) : -1
      if (idx >= 0) children.splice(idx, 0, child)
      else children.push(child)
      return child
    },
    removeChild(child) {
      const idx = children.indexOf(child)
      if (idx >= 0) {
        children.splice(idx, 1)
        child.parentNode = null
      }
      return child
    },
    contains(other) {
      let cur = other
      while (cur) {
        if (cur === el) return true
        cur = cur.parentNode
      }
      return false
    },
    addEventListener(type, fn) {
      if (!listeners.has(type)) listeners.set(type, [])
      listeners.get(type).push(fn)
    },
    dispatchEvent(ev) {
      const list = listeners.get(ev.type) || []
      for (const fn of list) fn(ev)
      return true
    },
    getBoundingClientRect() {
      return { left: 0, top: 0, width: 226, height: 26, right: 226, bottom: 26 }
    },
    querySelectorAll(sel) {
      const out = []
      const walk = (node) => {
        for (const c of node.children) {
          if (matchesSimpleSelector(c, sel)) out.push(c)
          walk(c)
        }
      }
      walk(el)
      return out
    },
  }
  return el
}

function matchesSimpleSelector(el, sel) {
  const s = sel.trim()
  if (s === 'span') return el.tagName === 'SPAN'
  if (s === 'button[aria-haspopup="menu"]') {
    return el.tagName === 'BUTTON' && el.getAttribute('aria-haspopup') === 'menu'
  }
  if (s === 'button[aria-haspopup="menu"][aria-expanded="true"]') {
    return el.tagName === 'BUTTON'
      && el.getAttribute('aria-haspopup') === 'menu'
      && el.getAttribute('aria-expanded') === 'true'
  }
  if (s === 'button[role="menuitem"]') {
    return el.tagName === 'BUTTON' && el.getAttribute('role') === 'menuitem'
  }
  if (s === 'button[role="menuitemradio"]') {
    return el.tagName === 'BUTTON' && el.getAttribute('role') === 'menuitemradio'
  }
  if (s === 'input[role="searchbox"]') {
    return el.tagName === 'INPUT' && el.getAttribute('role') === 'searchbox'
  }
  if (s === 'style[data-plugin-css="dsh-codex-effort-slider"]') {
    return el.tagName === 'STYLE' && el.getAttribute('data-plugin-css') === 'dsh-codex-effort-slider'
  }
  return false
}

function createMockDoc() {
  const doc = {
    body: null,
    createElement(tag) { return createMockElement(tag, doc) },
    createElementNS(_ns, tag) { return createMockElement(tag, doc) },
    getElementById(id) {
      let found = null
      const walk = (node) => {
        if (!node || found) return
        if (node.getAttribute && node.getAttribute('id') === id) { found = node; return }
        for (const c of (node.children || [])) walk(c)
      }
      walk(doc.body)
      return found
    },
    querySelector(sel) {
      return doc.body ? (doc.body.querySelectorAll(sel)[0] || null) : null
    },
    querySelectorAll(sel) {
      return doc.body ? doc.body.querySelectorAll(sel) : []
    },
  }
  doc.body = createMockElement('body', doc)
  return doc
}

test('detectModelBrand identifies major model families accurately', () => {
  assert.equal(detectModelBrand('DeepSeek-V4.1-Flash', 'deepseek'), 'deepseek')
  assert.equal(detectModelBrand('Gemini 4 Neon', 'google'), 'gemini')
  assert.equal(detectModelBrand('Claude Opus 5.5', 'anthropic'), 'claude')
  assert.equal(detectModelBrand('GPT-5 Codex', 'openai'), 'openai')
  assert.equal(detectModelBrand('GLM-4.5', 'zhipu'), 'zcode')
  assert.equal(detectModelBrand('Qwen3-Coder', 'alibaba'), 'qwen')
  assert.equal(detectModelBrand('Kimi K2', 'moonshot'), 'kimi')
  assert.equal(detectModelBrand('MiMo-V2.5-Pro', 'xiaomi'), 'xiaomi')
  assert.equal(detectModelBrand('Custom Local Model', 'local'), 'spark')
  // Model identity must always take precedence over relay/protocol provider names
  assert.equal(detectModelBrand('Gemini 4 Neon · Antigravity (local agy CLI)', 'magpie-anthropic'), 'gemini')
  assert.equal(detectModelBrand('Gemini 4 Carbon · Antigravity (local agy CLI)', 'magpie-anthropic'), 'gemini')
  assert.equal(detectModelBrand('DeepSeek-V4.1-Flash', 'openai-compatible'), 'deepseek')
  assert.equal(detectModelBrand('MiMo-V2.5-Pro', 'anthropic-proxy'), 'xiaomi')
  assert.equal(detectModelBrand('Claude Opus 5.5 · Devin', 'openai-relay'), 'claude')
  assert.equal(detectModelBrand('custom-endpoint', 'anthropic'), 'claude')
})

test('computeSliderVisuals keeps Off neutral and ramps purple energy on High/Max', () => {
  const off = computeSliderVisuals(0, { id: 'off', name: 'Off' })
  assert.equal(isOffEffortLevel({ id: 'off', name: '关闭' }), true)
  assert.equal(off.energy, 0)
  assert.equal(off.textColor, '')

  const high = computeSliderVisuals(0.67, { id: 'high', name: 'High' })
  assert.ok(high.energy > 0.4)
  assert.equal(high.tier, 'high')
  assert.match(high.fillGradient, /rgb\(77,147,248\)/)
  assert.ok(high.starCount >= 6)

  const max = computeSliderVisuals(1, { id: 'max', name: 'Max' })
  assert.equal(max.energy, 1)
  assert.equal(max.tier, 'max')
  assert.equal(resolveEffortTierKey({ id: 'max', name: 'Max' }, 3, 4), 'max')
})

test('flattenModelSnapshot extracts providers, models, selection and efforts', () => {
  const snap = {
    current: { provider: 'deepseek', model: 'ds-v4', reasoningEffort: 'high' },
    groups: [
      {
        id: 'deepseek',
        name: 'DeepSeek',
        models: [
          {
            id: 'ds-v4',
            name: 'DeepSeek-V4',
            reasoning: {
              defaultEffort: 'medium',
              efforts: [
                { id: 'off', name: 'Off' },
                { id: 'low', name: 'Low' },
                { id: 'medium', name: 'Medium' },
                { id: 'high', name: 'High' },
              ],
            },
          },
        ],
      },
      {
        id: 'anthropic',
        name: 'Anthropic',
        models: [
          { id: 'claude-opus', name: 'Claude Opus', reasoning: { efforts: [{ id: 'medium', name: 'Medium' }, { id: 'high', name: 'High' }] } },
        ],
      },
    ],
  }
  const flat = flattenModelSnapshot(snap)
  assert.equal(flat.length, 2)
  assert.equal(flat[0].selected, true)
  assert.equal(flat[0].brand, 'deepseek')
  assert.equal(flat[0].efforts.length, 4)
  assert.equal(flat[1].selected, false)
  assert.equal(flat[1].brand, 'claude')
})

test('createSessionModelPickerBridge enhances open menu, selects model/effort, and restores losslessly', async () => {
  const doc = createMockDoc()
  const composer = doc.createElement('div')
  composer.setAttribute('data-composer-card', '')
  const trigger = doc.createElement('button')
  trigger.setAttribute('aria-haspopup', 'menu')
  trigger.setAttribute('aria-expanded', 'true')
  trigger.setAttribute('aria-controls', 'model-menu-1')
  const nameSpan = doc.createElement('span')
  nameSpan.textContent = 'DeepSeek-V4'
  const effortSpan = doc.createElement('span')
  effortSpan.textContent = 'High'
  trigger.appendChild(nameSpan)
  trigger.appendChild(effortSpan)
  const anchor = doc.createElement('span')
  composer.appendChild(trigger)
  composer.appendChild(anchor)
  doc.body.appendChild(composer)

  const menu = doc.createElement('div')
  menu.setAttribute('id', 'model-menu-1')
  menu.setAttribute('role', 'menu')

  const rowModel = doc.createElement('button')
  rowModel.setAttribute('role', 'menuitem')
  const rowModelSpan = doc.createElement('span')
  rowModelSpan.textContent = '模型'
  rowModel.appendChild(rowModelSpan)

  const rowEffort = doc.createElement('button')
  rowEffort.setAttribute('role', 'menuitem')
  const rowEffortSpan = doc.createElement('span')
  rowEffortSpan.textContent = '推理等级'
  rowEffort.appendChild(rowEffortSpan)

  const rowExtra = doc.createElement('button')
  rowExtra.setAttribute('role', 'menuitem')
  const rowExtraSpan = doc.createElement('span')
  rowExtraSpan.textContent = '查看用量明细'
  rowExtra.appendChild(rowExtraSpan)

  menu.appendChild(rowModel)
  menu.appendChild(rowEffort)
  menu.appendChild(rowExtra)
  doc.body.appendChild(menu)

  const snapshot = {
    current: { provider: 'deepseek', model: 'ds-v4', reasoningEffort: 'high' },
    groups: [
      {
        id: 'deepseek',
        name: 'DeepSeek',
        models: [
          {
            id: 'ds-v4',
            name: 'DeepSeek-V4',
            reasoning: {
              defaultEffort: 'medium',
              efforts: [
                { id: 'off', name: 'Off' },
                { id: 'medium', name: 'Medium' },
                { id: 'high', name: 'High' },
                { id: 'max', name: 'Max' },
              ],
            },
          },
          {
            id: 'claude-sonnet',
            name: 'Claude Sonnet',
            reasoning: {
              defaultEffort: 'medium',
              efforts: [
                { id: 'medium', name: 'Medium' },
                { id: 'high', name: 'High' },
              ],
            },
          },
        ],
      },
    ],
  }

  const selections = []
  const storeListeners = new Set()
  let cfg = { ...DEFAULT_CONFIG }
  const store = {
    get: () => cfg,
    subscribe: (fn) => { storeListeners.add(fn); return () => storeListeners.delete(fn) },
  }
  const dirAccess = {
    getSnapshot: () => snapshot,
    subscribe: () => () => {},
    load: () => {},
    select: (payload) => { selections.push(payload); return Promise.resolve(true) },
  }

  let resizeEvents = 0
  const win = { dispatchEvent: () => { resizeEvents += 1 } }

  const bridge = createSessionModelPickerBridge({ doc, win, anchorEl: anchor, store, dirAccess })
  bridge.scan()

  // Trigger decorated with brand glyph & colored effort
  assert.equal(trigger.getAttribute('data-op-mp-trigger'), '1')
  assert.equal(trigger.firstChild.getAttribute('data-brand'), 'deepseek')
  assert.ok(effortSpan.style.color.length > 0)

  // Official Model + Effort rows hidden (standalone mode), extra row kept visible
  assert.equal(menu.getAttribute('data-op-mp-enhanced'), '1')
  assert.equal(rowModel.style.display, 'none')
  assert.equal(rowEffort.style.display, 'none')
  assert.equal(rowExtra.style.display, '')
  assert.equal(resizeEvents, 0)

  // Unified panel mounted as first child with search box + 2 model rows + slider
  const panelRoot = menu.firstChild
  assert.equal(panelRoot.getAttribute('data-op-mp-root'), '1')
  const searchWrap = panelRoot.children[1]
  assert.equal(searchWrap.className, 'op-mp-search')
  const listEl = panelRoot.children[3]
  assert.equal(listEl.children.length, 2)
  assert.equal(listEl.children[0].getAttribute('data-selected'), 'true')
  assert.equal(listEl.children[1].getAttribute('data-selected'), 'false')

  // Keyboard ArrowRight on ds-v4 slider commits next effort level (high -> max)
  const dsEffSection = panelRoot.children[5]
  const dsTrack = dsEffSection.children[1]
  assert.equal(dsTrack.getAttribute('role'), 'slider')
  dsTrack.dispatchEvent({ type: 'keydown', key: 'ArrowRight', preventDefault() {}, stopPropagation() {} })
  assert.equal(selections.length, 1)
  assert.equal(selections[0].reasoningEffort, 'max')

  // Clicking second model triggers directory.select preserving compatible effort ('high')
  listEl.children[1].dispatchEvent({ type: 'click', preventDefault() {}, stopPropagation() {} })
  assert.equal(selections.length, 2)
  assert.deepEqual(selections[1], { provider: 'deepseek', model: 'claude-sonnet', reasoningEffort: 'high' })

  // Switching from DeepSeek (codex) to Claude automatically switches slider theme to 'claude' pixel-matrix + max aura!
  assert.equal(panelRoot.children[5].getAttribute('data-theme'), 'claude')
  assert.equal(panelRoot.children[5].getAttribute('data-max'), '1')

  // After switching to claude-sonnet (2 efforts: medium/high), ArrowLeft steps down to medium
  const claudeTrack = panelRoot.children[5].children[1]
  assert.equal(claudeTrack, dsTrack, 'Slider track must persist across model switches')
  claudeTrack.dispatchEvent({ type: 'keydown', key: 'ArrowLeft', preventDefault() {}, stopPropagation() {} })
  assert.equal(selections.length, 3)
  assert.equal(selections[2].reasoningEffort, 'medium')
  assert.equal(panelRoot.children[5].getAttribute('data-max'), '0')

  // Lossless teardown restores official rows and removes all injected nodes
  bridge.dispose()
  assert.equal(menu.getAttribute('data-op-mp-enhanced'), null)
  assert.equal(rowModel.style.display, '')
  assert.equal(rowEffort.style.display, '')
  assert.equal(trigger.getAttribute('data-op-mp-trigger'), null)
  assert.equal(effortSpan.style.color, '')
})

test('model picker yields effort row and trigger color when dsh-codex-effort-slider is active', () => {
  const doc = createMockDoc()
  const cesStyle = doc.createElement('style')
  cesStyle.setAttribute('data-plugin-css', 'dsh-codex-effort-slider')
  doc.body.appendChild(cesStyle)
  assert.equal(detectExternalEffortSlider(doc), true)

  const composer = doc.createElement('div')
  composer.setAttribute('data-composer-card', '')
  const trigger = doc.createElement('button')
  trigger.setAttribute('aria-haspopup', 'menu')
  trigger.setAttribute('aria-expanded', 'true')
  trigger.setAttribute('aria-controls', 'model-menu-2')
  trigger.getBoundingClientRect = () => ({ left: 400, top: 700, width: 180, height: 32, right: 580, bottom: 732 })
  const nameSpan = doc.createElement('span')
  nameSpan.textContent = 'DeepSeek-V4'
  const effortSpan = doc.createElement('span')
  effortSpan.textContent = 'Max'
  effortSpan.style.color = 'rgb(139, 92, 246)'
  trigger.appendChild(nameSpan)
  trigger.appendChild(effortSpan)
  const anchor = doc.createElement('span')
  composer.appendChild(trigger)
  composer.appendChild(anchor)
  doc.body.appendChild(composer)

  const menu = doc.createElement('div')
  menu.setAttribute('id', 'model-menu-2')
  menu.setAttribute('role', 'menu')
  menu.getBoundingClientRect = () => ({ left: 400, top: 520, width: 300, height: 300, right: 700, bottom: 820 })

  const rowModel = doc.createElement('button')
  rowModel.setAttribute('role', 'menuitem')
  const rowModelSpan = doc.createElement('span')
  rowModelSpan.textContent = '模型'
  rowModel.appendChild(rowModelSpan)

  const rowEffort = doc.createElement('button')
  rowEffort.setAttribute('role', 'menuitem')
  const rowEffortSpan = doc.createElement('span')
  rowEffortSpan.textContent = '推理等级'
  rowEffort.appendChild(rowEffortSpan)

  menu.appendChild(rowModel)
  menu.appendChild(rowEffort)
  doc.body.appendChild(menu)

  const snapshot = {
    current: { provider: 'deepseek', model: 'ds-v4', reasoningEffort: 'max' },
    groups: [
      {
        id: 'deepseek',
        name: 'DeepSeek',
        models: [{ id: 'ds-v4', name: 'DeepSeek-V4', reasoning: { efforts: [{ id: 'medium', name: 'Medium' }, { id: 'max', name: 'Max' }] } }],
      },
      {
        id: 'xiaomi',
        name: 'Xiaomi',
        models: [{ id: 'mimo-v2', name: 'MiMo-V2', reasoning: { efforts: [{ id: 'high', name: 'High' }] } }],
      },
    ],
  }

  const store = { get: () => ({ ...DEFAULT_CONFIG }), subscribe: () => () => {} }
  const dirAccess = { getSnapshot: () => snapshot, subscribe: () => () => {}, load: () => {}, select: () => Promise.resolve(true) }
  const bridge = createSessionModelPickerBridge({ doc, win: null, anchorEl: anchor, store, dirAccess })
  bridge.scan()

  // Model row hidden, Effort row KEPT visible for dsh-codex-effort-slider
  assert.equal(rowModel.style.display, 'none')
  assert.equal(rowEffort.style.display, '')
  // Trigger effort color left untouched for dsh-codex-effort-slider
  assert.equal(effortSpan.style.color, 'rgb(139, 92, 246)')
  // Menu clamped upward above trigger (tr.top = 700, height = 300 -> top = 392px)
  assert.equal(menu.style.top, '392px')
  // Provider filter pills rendered after search box for multi-provider snapshot (All + DeepSeek + Xiaomi = 3)
  const panelRoot = menu.firstChild
  const providerTabs = panelRoot.children[2]
  assert.equal(providerTabs.className, 'op-mp-providers')
  assert.equal(providerTabs.children.length, 3)

  bridge.dispose()
  assert.equal(rowModel.style.display, '')
  assert.equal(menu.style.top, '')
})

test('slider preserves DOM across repeated scans and reads layout rect only once during drag', () => {
  const doc = createMockDoc()
  const composer = doc.createElement('div')
  composer.setAttribute('data-composer-card', '')
  const trigger = doc.createElement('button')
  trigger.setAttribute('aria-haspopup', 'menu')
  trigger.setAttribute('aria-expanded', 'true')
  trigger.setAttribute('aria-controls', 'model-menu-drag')
  const anchor = doc.createElement('span')
  composer.appendChild(trigger)
  composer.appendChild(anchor)
  doc.body.appendChild(composer)

  const menu = doc.createElement('div')
  menu.setAttribute('id', 'model-menu-drag')
  menu.setAttribute('role', 'menu')
  const rowModel = doc.createElement('button')
  rowModel.setAttribute('role', 'menuitem')
  const spanM = doc.createElement('span')
  spanM.textContent = '模型'
  rowModel.appendChild(spanM)
  menu.appendChild(rowModel)
  doc.body.appendChild(menu)

  const snapshot = {
    current: { provider: 'deepseek', model: 'ds-v4', reasoningEffort: 'high' },
    groups: [
      {
        id: 'deepseek',
        name: 'DeepSeek',
        models: [
          {
            id: 'ds-v4',
            name: 'DeepSeek-V4',
            reasoning: {
              defaultEffort: 'medium',
              efforts: [
                { id: 'off', name: 'Off' },
                { id: 'medium', name: 'Medium' },
                { id: 'high', name: 'High' },
                { id: 'max', name: 'Max' },
              ],
            },
          },
        ],
      },
    ],
  }

  const selections = []
  const store = { get: () => ({ ...DEFAULT_CONFIG }), subscribe: () => () => {} }
  const dirAccess = {
    getSnapshot: () => snapshot,
    subscribe: () => () => {},
    load: () => {},
    select: (p) => { selections.push(p); return Promise.resolve(true) },
  }

  const bridge = createSessionModelPickerBridge({ doc, win: null, anchorEl: anchor, store, dirAccess })
  bridge.scan()
  const trackBefore = menu.firstChild.children[5].children[1]

  // Repeated background scans with unchanged snapshot MUST keep the exact same slider DOM node
  bridge.scan()
  bridge.scan()
  const trackAfter = menu.firstChild.children[5].children[1]
  assert.equal(trackAfter, trackBefore, 'Slider DOM must not be rebuilt on unchanged scans')

  // Track layout read must happen ONLY ONCE on pointerdown, ZERO times on pointermove
  let rectReads = 0
  trackBefore.getBoundingClientRect = () => {
    rectReads += 1
    return { left: 100, top: 200, width: 226, height: 26, right: 326, bottom: 226 }
  }

  trackBefore.dispatchEvent({ type: 'pointerdown', button: 0, pointerId: 1, clientX: 180, preventDefault() {}, stopPropagation() {} })
  for (let x = 190; x <= 310; x += 20) {
    trackBefore.dispatchEvent({ type: 'pointermove', pointerId: 1, clientX: x, stopPropagation() {} })
  }
  assert.equal(rectReads, 1, 'Expected exactly 1 layout read (on pointerdown) and 0 during pointermove')
  assert.equal(selections.length, 0, 'Must not commit to DSH store mid-drag')

  trackBefore.dispatchEvent({ type: 'pointerup', pointerId: 1, clientX: 313, stopPropagation() {} })
  assert.equal(selections.length, 1)
  assert.equal(selections[0].reasoningEffort, 'max')

  bridge.dispose()
})

test('filterModels and live search bar filter in-place without rebuilding input or slider', () => {
  const flat = flattenModelSnapshot({
    current: { provider: 'deepseek', model: 'ds-v4-flash', reasoningEffort: 'high' },
    groups: [
      {
        id: 'deepseek',
        name: 'DeepSeek',
        models: [
          { id: 'ds-v4-flash', name: 'DeepSeek-V4.1-Flash', reasoning: { efforts: [{ id: 'medium', name: 'Medium' }, { id: 'high', name: 'High' }] } },
          { id: 'ds-v4-pro', name: 'DeepSeek-V4-Pro', reasoning: { efforts: [{ id: 'high', name: 'High' }] } },
        ],
      },
      {
        id: 'xiaomi',
        name: 'Xiaomi',
        models: [
          { id: 'mimo-v2', name: 'MiMo-V2-Pro', reasoning: { efforts: [{ id: 'high', name: 'High' }] } },
        ],
      },
    ],
  })

  // Multi-token search across model name & provider
  assert.equal(filterModels(flat, '__all__', 'v4 flash').length, 1)
  assert.equal(filterModels(flat, '__all__', 'xiaomi pro').length, 1)
  assert.equal(filterModels(flat, 'deepseek', 'mimo').length, 0)

  // End-to-end live DOM search
  const doc = createMockDoc()
  const composer = doc.createElement('div')
  composer.setAttribute('data-composer-card', '')
  const trigger = doc.createElement('button')
  trigger.setAttribute('aria-haspopup', 'menu')
  trigger.setAttribute('aria-expanded', 'true')
  trigger.setAttribute('aria-controls', 'model-menu-search')
  const anchor = doc.createElement('span')
  composer.appendChild(trigger)
  composer.appendChild(anchor)
  doc.body.appendChild(composer)

  const menu = doc.createElement('div')
  menu.setAttribute('id', 'model-menu-search')
  menu.setAttribute('role', 'menu')
  const rowModel = doc.createElement('button')
  rowModel.setAttribute('role', 'menuitem')
  const spanM = doc.createElement('span')
  spanM.textContent = '模型'
  rowModel.appendChild(spanM)
  menu.appendChild(rowModel)
  doc.body.appendChild(menu)

  const snapshot = {
    current: { provider: 'deepseek', model: 'ds-v4-flash', reasoningEffort: 'high' },
    groups: [
      {
        id: 'deepseek',
        name: 'DeepSeek',
        models: [
          { id: 'ds-v4-flash', name: 'DeepSeek-V4.1-Flash', reasoning: { efforts: [{ id: 'medium', name: 'Medium' }, { id: 'high', name: 'High' }] } },
          { id: 'ds-v4-pro', name: 'DeepSeek-V4-Pro', reasoning: { efforts: [{ id: 'medium', name: 'Medium' }, { id: 'high', name: 'High' }] } },
        ],
      },
      {
        id: 'xiaomi',
        name: 'Xiaomi',
        models: [
          { id: 'mimo-v2', name: 'MiMo-V2-Pro', reasoning: { efforts: [{ id: 'medium', name: 'Medium' }, { id: 'high', name: 'High' }] } },
        ],
      },
    ],
  }
  const selections = []
  const store = { get: () => ({ ...DEFAULT_CONFIG }), subscribe: () => () => {} }
  const dirAccess = {
    getSnapshot: () => snapshot,
    subscribe: () => () => {},
    load: () => {},
    select: (p) => { selections.push(p); return Promise.resolve(true) },
  }

  const bridge = createSessionModelPickerBridge({ doc, win: null, anchorEl: anchor, store, dirAccess })
  bridge.scan()

  const panelRoot = menu.firstChild
  const searchWrap = panelRoot.children[1]
  const searchInput = searchWrap.children[1]
  const searchClear = searchWrap.children[2]
  const listEl = panelRoot.children[3]
  const trackBefore = panelRoot.children[5].children[1]

  // Typing 'mimo' updates only listEl in-place; input & slider track stay identical DOM nodes
  searchInput.value = 'mimo'
  searchInput.dispatchEvent({ type: 'input', stopPropagation() {} })
  assert.equal(panelRoot.children[1].children[1], searchInput)
  assert.equal(panelRoot.children[5].children[1], trackBefore)
  assert.equal(searchClear.style.display, '')
  // 1 group header + 1 matched row = 2 children
  assert.equal(listEl.children.length, 2)
  assert.equal(listEl.children[1].getAttribute('data-model'), 'mimo-v2')

  // Pressing Enter quick-selects the first matching model
  searchInput.dispatchEvent({ type: 'keydown', key: 'Enter', preventDefault() {}, stopPropagation() {} })
  assert.equal(selections.length, 1)
  assert.equal(selections[0].model, 'mimo-v2')

  // Pressing Escape when search text is present clears query without closing
  let escStopped = false
  const liveInput = menu.firstChild.children[1].children[1]
  liveInput.value = 'nope'
  liveInput.dispatchEvent({ type: 'input', stopPropagation() {} })
  assert.equal(menu.firstChild.children[3].firstChild.className, 'op-mp-empty')
  liveInput.dispatchEvent({ type: 'keydown', key: 'Escape', preventDefault() {}, stopPropagation() { escStopped = true } })
  assert.equal(escStopped, true)
  assert.equal(liveInput.value, '')

  // Switching models keeps slider DOM & search input identical, updates energy continuously,
  // and re-hides any newly mounted native `推理等级` row
  const effSectionBefore = panelRoot.children[5]
  const trackNodeBefore = effSectionBefore.children[1]
  assert.equal(liveInput, searchInput)
  assert.equal(trackNodeBefore, trackBefore)

  // Simulate DSH re-mounting a native `推理等级` row after switching model
  const newNativeEffortRow = doc.createElement('button')
  newNativeEffortRow.setAttribute('role', 'menuitem')
  const newSpan = doc.createElement('span')
  newSpan.textContent = '推理等级'
  newNativeEffortRow.appendChild(newSpan)
  menu.appendChild(newNativeEffortRow)

  snapshot.current = { provider: 'xiaomi', model: 'mimo-v2', reasoningEffort: 'high' }
  bridge.scan()

  assert.equal(newNativeEffortRow.getAttribute('data-op-mp-hidden'), '1')
  assert.equal(newNativeEffortRow.style.display, 'none')
  assert.equal(panelRoot.children[5].children[1], trackBefore, 'Slider track must stay mounted in-place across model switches')
  assert.equal(panelRoot.children[5].getAttribute('data-energy'), '1', 'Max/High effort must set data-energy=1')
  assert.equal(panelRoot.children[5].getAttribute('data-theme'), 'xiaomi', 'Xiaomi MiMo model must activate xiaomi Hyper Orange slider theme')

  bridge.dispose()
})

test('all 9 brand slider themes compute visuals and paint cleanly in dark & light modes', () => {
  const brands = ['gemini', 'claude', 'deepseek', 'xiaomi', 'qwen', 'openai', 'kimi', 'zcode']
  assert.equal(resolveSliderTheme('spark'), 'codex')
  assert.equal(usesCanvasFxTheme('codex'), false)

  const gradStub = { addColorStop() {} }
  for (const brand of brands) {
    assert.equal(resolveSliderTheme(brand), brand)
    assert.equal(usesCanvasFxTheme(brand), true)
    const vis = computeSliderVisuals(1, { id: 'max', name: 'Max' }, { theme: brand, count: 4, hasOffFirst: false })
    assert.equal(vis.theme, brand)
    assert.ok(vis.fxIntensity > 0, `Expected positive fxIntensity for ${brand}`)
    assert.ok(vis.textColor.length > 0, `Expected non-empty textColor for ${brand}`)
    if (brand === 'gemini') {
      assert.match(vis.fillGradient, /#4285F4[\s\S]*#EA4335[\s\S]*#FBBC04[\s\S]*#34A853/)
    }

    for (const dark of [true, false]) {
      let drawCalls = 0
      const ctxStub = {
        globalAlpha: 1,
        fillStyle: '',
        strokeStyle: '',
        lineWidth: 1,
        lineCap: 'butt',
        clearRect() {},
        fillRect() { drawCalls += 1 },
        beginPath() {},
        closePath() {},
        moveTo() {},
        lineTo() {},
        quadraticCurveTo() {},
        arc() {},
        fill() { drawCalls += 1 },
        stroke() { drawCalls += 1 },
        createLinearGradient() { return gradStub },
        createRadialGradient() { return gradStub },
      }
      paintThemedSliderCanvas(brand, ctxStub, 220, 28, dark, 0.75, 1.25, vis.fxIntensity)
      assert.ok(drawCalls > 2, `Expected procedural canvas draw calls for ${brand} (dark=${dark})`)
    }
  }
})

test('provider pills bar translates vertical wheel into horizontal scroll and updates edge fade cues', () => {
  const doc = createMockDoc()
  const composer = doc.createElement('div')
  composer.setAttribute('data-composer-card', '')
  const trigger = doc.createElement('button')
  trigger.setAttribute('aria-haspopup', 'menu')
  trigger.setAttribute('aria-expanded', 'true')
  trigger.setAttribute('aria-controls', 'model-menu-wheel')
  const anchor = doc.createElement('span')
  composer.appendChild(trigger)
  composer.appendChild(anchor)
  doc.body.appendChild(composer)

  const menu = doc.createElement('div')
  menu.setAttribute('id', 'model-menu-wheel')
  menu.setAttribute('role', 'menu')
  const rowModel = doc.createElement('button')
  rowModel.setAttribute('role', 'menuitem')
  const rowModelSpan = doc.createElement('span')
  rowModelSpan.textContent = '模型'
  rowModel.appendChild(rowModelSpan)
  menu.appendChild(rowModel)
  doc.body.appendChild(menu)

  const snapshot = {
    current: { provider: 'p1', model: 'm1', reasoningEffort: 'high' },
    groups: [
      { id: 'p1', name: 'DeepSeek', models: [{ id: 'm1', name: 'DeepSeek-V4', reasoning: { efforts: [{ id: 'low', name: 'Low' }, { id: 'high', name: 'High' }] } }] },
      { id: 'p2', name: 'DeepSeek Account', models: [{ id: 'm2', name: 'DeepSeek-R1', reasoning: { efforts: [] } }] },
      { id: 'p3', name: 'xiaomi', models: [{ id: 'm3', name: 'MiMo-V2.5-Pro', reasoning: { efforts: [] } }] },
      { id: 'p4', name: 'alibaba', models: [{ id: 'm4', name: 'Qwen3-Coder', reasoning: { efforts: [] } }] },
    ],
  }

  const store = { get: () => ({ ...DEFAULT_CONFIG }), subscribe: () => () => {} }
  const dirAccess = { getSnapshot: () => snapshot, subscribe: () => () => {}, load: () => {}, select: () => Promise.resolve(true) }
  const bridge = createSessionModelPickerBridge({ doc, win: {}, anchorEl: anchor, store, dirAccess })
  bridge.scan()

  const panelRoot = menu.firstChild
  const tabs = panelRoot.children[2]
  assert.equal(tabs.className, 'op-mp-providers')
  tabs.clientWidth = 260
  tabs.scrollWidth = 520
  tabs.scrollLeft = 0

  let prevented = false
  let stopped = false
  tabs.dispatchEvent({
    type: 'wheel',
    deltaX: 0,
    deltaY: 96,
    deltaMode: 0,
    preventDefault() { prevented = true },
    stopPropagation() { stopped = true },
  })
  assert.equal(prevented, true)
  assert.equal(stopped, true)
  assert.equal(tabs.scrollLeft, 96)
  assert.equal(tabs.getAttribute('data-scroll-l'), '1')
  assert.equal(tabs.getAttribute('data-scroll-r'), '1')

  // Scrolling to far right clamps cleanly and hides right edge fade
  tabs.dispatchEvent({
    type: 'wheel',
    deltaX: 0,
    deltaY: 400,
    deltaMode: 0,
    preventDefault() {},
    stopPropagation() {},
  })
  assert.equal(tabs.scrollLeft, 260)
  assert.equal(tabs.getAttribute('data-scroll-l'), '1')
  assert.equal(tabs.getAttribute('data-scroll-r'), '0')

  bridge.dispose()
})

test('no model: keep DSH search intact until the next opening with a valid selection', () => {
  const doc = createMockDoc()
  const composer = doc.createElement('div')
  composer.setAttribute('data-composer-card', '')
  const trigger = doc.createElement('button')
  trigger.setAttribute('aria-haspopup', 'menu')
  trigger.setAttribute('aria-expanded', 'true')
  trigger.setAttribute('aria-controls', 'model-menu-empty')
  const triggerSpan = doc.createElement('span')
  triggerSpan.textContent = '选择模型'
  trigger.appendChild(triggerSpan)
  const anchor = doc.createElement('span')
  composer.appendChild(trigger)
  composer.appendChild(anchor)
  doc.body.appendChild(composer)

  // DSH opens `pane="model"` with `role="group"` directly when `snapshot.current === null`
  const menu = doc.createElement('div')
  menu.setAttribute('id', 'model-menu-empty')
  menu.setAttribute('role', 'group')

  const material = doc.createElement('div')
  material.setAttribute('aria-hidden', 'true')
  const searchRow = doc.createElement('div')
  const nativeSearch = doc.createElement('input')
  nativeSearch.setAttribute('role', 'searchbox')
  searchRow.appendChild(nativeSearch)
  const nativeGroups = doc.createElement('div')
  nativeGroups.setAttribute('role', 'menu')
  const nativeRadio = doc.createElement('button')
  nativeRadio.setAttribute('role', 'menuitemradio')
  nativeRadio.textContent = 'DeepSeek-V4'
  nativeGroups.appendChild(nativeRadio)

  menu.appendChild(material)
  menu.appendChild(searchRow)
  menu.appendChild(nativeGroups)
  doc.body.appendChild(menu)

  const snapshot = {
    current: null,
    groups: [
      {
        id: 'deepseek',
        name: 'DeepSeek',
        models: [
          { id: 'ds-v4', name: 'DeepSeek-V4', reasoning: { defaultEffort: 'high', efforts: [{ id: 'low', name: 'Low' }, { id: 'high', name: 'High' }] } },
        ],
      },
      {
        id: 'anthropic',
        name: 'Anthropic',
        models: [
          { id: 'claude-opus', name: 'Claude Opus', reasoning: { defaultEffort: 'high', efforts: [{ id: 'medium', name: 'Medium' }, { id: 'high', name: 'High' }] } },
        ],
      },
    ],
  }

  const selections = []
  const store = { get: () => ({ ...DEFAULT_CONFIG }), subscribe: () => () => {} }
  const dirAccess = {
    getSnapshot: () => snapshot,
    subscribe: () => () => {},
    load: () => {},
    select: (payload) => { selections.push(payload); return Promise.resolve(true) },
  }

  const bridge = createSessionModelPickerBridge({ doc, win: {}, anchorEl: anchor, store, dirAccess })
  bridge.scan()

  // DSH focuses this search on first selection. Never hide it, even briefly.
  assert.equal(menu.getAttribute('data-op-mp-enhanced'), null)
  assert.equal(searchRow.style.display || '', '')
  assert.equal(nativeGroups.style.display || '', '')
  assert.equal(trigger.getAttribute('data-op-mp-trigger'), null)
  assert.equal(menu.firstChild, material)
  snapshot.current = { provider: 'deepseek', model: 'ds-v4', reasoningEffort: 'high' }
  bridge.scan()
  assert.equal(menu.firstChild, material, 'a late model directory must not replace an open native picker')
  assert.equal(selections.length, 0)

  trigger.setAttribute('aria-expanded', 'false')
  bridge.scan()
  triggerSpan.textContent = 'DeepSeek-V4'
  trigger.setAttribute('aria-expanded', 'true')
  bridge.scan()
  assert.equal(menu.getAttribute('data-op-mp-enhanced'), '1')
  assert.equal(searchRow.style.display, 'none')
  assert.equal(nativeGroups.style.display, 'none')

  const panelRoot = menu.firstChild
  assert.equal(panelRoot.getAttribute('data-op-mp-root'), '1')
  const listEl = panelRoot.children[3]
  const rows = listEl.children.filter((c) => c.className === 'op-mp-row')
  assert.equal(rows.length, 2)
  assert.equal(rows[0].getAttribute('data-selected'), 'true')
  assert.equal(rows[1].getAttribute('data-selected'), 'false')
  assert.equal(panelRoot.children[5].style.display, '')

  // Selecting Claude Opus activates selection + Claude effort slider immediately
  rows[1].dispatchEvent({ type: 'click', preventDefault() {}, stopPropagation() {} })
  assert.equal(selections.length, 1)
  assert.deepEqual(selections[0], { provider: 'anthropic', model: 'claude-opus', reasoningEffort: 'high' })
  assert.equal(panelRoot.children[5].style.display, '')
  assert.equal(panelRoot.children[5].getAttribute('data-theme'), 'claude')

  // A provider can disappear while the menu remains open.
  snapshot.current = { provider: 'gone', model: 'gone' }
  bridge.scan()
  assert.equal(menu.firstChild, material)
  assert.equal(selections.length, 1)
  assert.equal(searchRow.style.display, '')
  assert.equal(nativeGroups.style.display, '')
  bridge.dispose()
  assert.equal(menu.getAttribute('data-op-mp-enhanced'), null)
  assert.equal(searchRow.style.display, '')
  assert.equal(nativeGroups.style.display, '')
})

test('a stale directory, focused host search or thrown panel mount keeps the native model list usable', () => {
  const doc = createMockDoc()
  const composer = doc.createElement('div')
  composer.setAttribute('data-composer-card', '')
  const trigger = doc.createElement('button')
  trigger.setAttribute('aria-haspopup', 'menu')
  trigger.setAttribute('aria-expanded', 'true')
  trigger.setAttribute('aria-controls', 'popup')
  trigger.textContent = '请选择模型'
  const anchor = doc.createElement('span')
  composer.appendChild(trigger)
  composer.appendChild(anchor)
  doc.body.appendChild(composer)
  const popup = doc.createElement('div')
  popup.setAttribute('id', 'popup')
  popup.setAttribute('role', 'group')
  const search = doc.createElement('input')
  search.setAttribute('role', 'searchbox')
  search.style.display = 'block'
  search.matches = selector => selector.includes('input')
  popup.appendChild(search)
  doc.body.appendChild(popup)
  const snapshot = { current: { provider: 'p', model: 'm' }, groups: [{id:'p',models:[{id:'m',name:'Model'}]}] }
  const store = {get:()=>DEFAULT_CONFIG, subscribe:()=>()=>{}}
  const dirAccess = {getSnapshot:()=>snapshot, subscribe:()=>()=>{}, load(){}}
  const win = {}
  let attempts = 0
  const insert = popup.insertBefore
  popup.insertBefore = () => { attempts++; throw new Error('mount failed') }
  const bridge = createSessionModelPickerBridge({doc,win,anchorEl:anchor,store,dirAccess})
  const reopen = () => {
    trigger.setAttribute('aria-expanded','false')
    bridge.scan()
    trigger.setAttribute('aria-expanded','true')
    bridge.scan()
  }
  assert.equal(attempts,0)
  trigger.textContent = 'Model'
  doc.activeElement = search
  reopen()
  assert.equal(attempts,0)
  doc.activeElement = trigger
  reopen()
  bridge.scan()
  assert.equal(attempts,1, 'must not retry after its own cleanup mutations')
  assert.equal(popup.getAttribute('data-op-mp-enhanced'),null)
  assert.equal(search.getAttribute('data-op-mp-hidden'),null)
  assert.equal(search.style.display,'block')
  assert.equal(win.__dshPrismModelMenuOpen,false)
  popup.insertBefore = insert
  reopen()
  assert.equal(popup.getAttribute('data-op-mp-enhanced'),'1')
  bridge.dispose()
  assert.equal(search.style.display,'block')
})

test('slider drag uses direct 1:1 GPU opposing-translate clip and decouples Canvas2D cadence', () => {
  const doc = createMockDoc()
  const composer = doc.createElement('div')
  composer.setAttribute('data-composer-card', '')
  const trigger = doc.createElement('button')
  trigger.setAttribute('aria-haspopup', 'menu')
  trigger.setAttribute('aria-expanded', 'true')
  trigger.setAttribute('aria-controls', 'model-menu-perf')
  const anchor = doc.createElement('span')
  composer.appendChild(trigger)
  composer.appendChild(anchor)
  doc.body.appendChild(composer)

  const menu = doc.createElement('div')
  menu.setAttribute('id', 'model-menu-perf')
  menu.setAttribute('role', 'menu')
  const rowModel = doc.createElement('button')
  rowModel.setAttribute('role', 'menuitem')
  const rowSpan = doc.createElement('span')
  rowSpan.textContent = '模型'
  rowModel.appendChild(rowSpan)
  menu.appendChild(rowModel)
  doc.body.appendChild(menu)

  const snapshot = {
    current: { provider: 'xiaomi', model: 'mimo-v2', reasoningEffort: 'low' },
    groups: [
      {
        id: 'xiaomi',
        name: 'Xiaomi',
        models: [
          {
            id: 'mimo-v2',
            name: 'MiMo-V2-Pro',
            reasoning: {
              defaultEffort: 'medium',
              efforts: [
                { id: 'low', name: 'Low' },
                { id: 'medium', name: 'Medium' },
                { id: 'high', name: 'High' },
                { id: 'max', name: 'Max' },
              ],
            },
          },
        ],
      },
    ],
  }

  let rafIdSeq = 0
  const rafQueue = new Map()
  const prevRaf = globalThis.requestAnimationFrame
  const prevCaf = globalThis.cancelAnimationFrame
  globalThis.requestAnimationFrame = (fn) => {
    const id = ++rafIdSeq
    rafQueue.set(id, fn)
    return id
  }
  globalThis.cancelAnimationFrame = (id) => {
    rafQueue.delete(id)
  }

  try {
    const store = { get: () => ({ ...DEFAULT_CONFIG }), subscribe: () => () => {} }
    const dirAccess = {
      getSnapshot: () => snapshot,
      subscribe: () => () => {},
      load: () => {},
      select: () => Promise.resolve(true),
    }

    const bridge = createSessionModelPickerBridge({ doc, win: {}, anchorEl: anchor, store, dirAccess })
    bridge.scan()

    const effSection = menu.firstChild.children[5]
    const track = effSection.children[1]
    const fillClip = track.children[1]
    const fill = fillClip.children[0]
    const fillInner = fill.children[0]
    const fxCanvas = fillInner.children[2]
    const knobSlide = track.children[3].children[0]

    assert.equal(fillClip.className, 'op-mp-fill-clip')
    assert.equal(fill.className, 'op-mp-fill')
    assert.equal(fillInner.className, 'op-mp-fill-inner')

    let canvasPaints = 0
    let linearGradients = 0
    const gradStub = { addColorStop() {} }
    const ctxStub = {
      globalAlpha: 1,
      fillStyle: '',
      strokeStyle: '',
      lineWidth: 1,
      lineCap: 'butt',
      setTransform() {},
      clearRect() { canvasPaints += 1 },
      fillRect() {},
      beginPath() {},
      closePath() {},
      moveTo() {},
      lineTo() {},
      quadraticCurveTo() {},
      arc() {},
      fill() {},
      stroke() {},
      createLinearGradient() { linearGradients += 1; return gradStub },
      createRadialGradient() { return gradStub },
    }
    fxCanvas.getContext = () => ctxStub
    track.getBoundingClientRect = () => ({ left: 100, top: 200, width: 228, height: 28, right: 328, bottom: 228 })

    // Grab thumb at pct = 0 (left + 14 = 114) and drag rapidly across 6 120Hz frames (8ms each)
    track.dispatchEvent({ type: 'pointerdown', button: 0, pointerId: 7, clientX: 114, preventDefault() {}, stopPropagation() {} })
    assert.equal(effSection.getAttribute('data-dragging'), '1')
    assert.equal(track.getAttribute('data-dragging'), '1')

    canvasPaints = 0
    linearGradients = 0
    const xs = [154, 194, 234, 274, 304, 314]
    let now = 1000
    for (let i = 0; i < xs.length; i += 1) {
      now += 8
      track.dispatchEvent({ type: 'pointermove', pointerId: 7, clientX: xs[i], buttons: 1, stopPropagation() {} })
      const entries = [...rafQueue.entries()]
      rafQueue.clear()
      for (const [, fn] of entries) fn(now)
    }

    // 1. Direct 1:1 tracking: after final pointermove at x=314 (usable=200 => pct=1.0), knob reaches 200.00px immediately!
    assert.equal(knobSlide.style.transform, 'translate3d(200.00px, 0, 0)')
    // 2. Opposing-translate GPU clip: fill shifts -14.00px and fillInner shifts +14.00px, ZERO clipPath/backgroundSize!
    assert.equal(fill.style.transform, 'translate3d(-14.00px, 0, 0)')
    assert.equal(fillInner.style.transform, 'translate3d(14.00px, 0, 0)')
    assert.equal(fill.style.clipPath, '')
    assert.equal(fill.style.backgroundSize, '')
    // 3. Decoupled Canvas2D cadence: 6x 8ms (48ms total) drag frames produce <= 2 canvas paints (not 6!)
    //    and cached Xiaomi linear bg allocates at most 1 gradient across all frames!
    assert.ok(canvasPaints <= 2, `Expected throttled canvas paints <= 2 over 48ms drag, got ${canvasPaints}`)
    assert.ok(linearGradients <= 1, `Expected Xiaomi cached bg gradient <= 1 allocation, got ${linearGradients}`)

    track.dispatchEvent({ type: 'pointerup', pointerId: 7, clientX: 314, stopPropagation() {} })
    assert.equal(effSection.getAttribute('data-dragging'), null)
    assert.equal(track.getAttribute('data-dragging'), null)

    bridge.dispose()
  } finally {
    globalThis.requestAnimationFrame = prevRaf
    globalThis.cancelAnimationFrame = prevCaf
  }
})

test('DSH 0.3.0 CSS-anchored [data-model-menu] preserves anchor positioning and yields plugin detail panes', () => {
  const doc = createMockDoc()
  const composer = doc.createElement('div')
  composer.setAttribute('data-composer-card', '')
  const trigger = doc.createElement('button')
  trigger.setAttribute('aria-haspopup', 'menu')
  trigger.setAttribute('aria-expanded', 'true')
  trigger.setAttribute('aria-controls', 'model-menu-030')
  trigger.getBoundingClientRect = () => ({ left: 400, top: 700, width: 180, height: 28, right: 580, bottom: 728 })
  const anchor = doc.createElement('span')
  composer.appendChild(trigger)
  composer.appendChild(anchor)
  doc.body.appendChild(composer)

  const menu = doc.createElement('div')
  menu.setAttribute('id', 'model-menu-030')
  menu.setAttribute('data-model-menu', '')
  menu.setAttribute('role', 'menu')
  menu.getBoundingClientRect = () => ({ left: 400, top: 520, width: 300, height: 300, right: 700, bottom: 820 })
  const rowModel = doc.createElement('button')
  rowModel.setAttribute('role', 'menuitem')
  const rowModelSpan = doc.createElement('span')
  rowModelSpan.textContent = '模型'
  rowModel.appendChild(rowModelSpan)
  menu.appendChild(rowModel)
  doc.body.appendChild(menu)

  const snapshot = {
    current: { provider: 'deepseek', model: 'ds-v4', reasoningEffort: 'high' },
    groups: [
      {
        id: 'deepseek',
        name: 'DeepSeek',
        models: [{ id: 'ds-v4', name: 'DeepSeek-V4', reasoning: { efforts: [{ id: 'low', name: 'Low' }, { id: 'high', name: 'High' }] } }],
      },
    ],
  }
  const store = { get: () => ({ ...DEFAULT_CONFIG }), subscribe: () => () => {} }
  const dirAccess = { getSnapshot: () => snapshot, subscribe: () => () => {}, load: () => {}, select: () => Promise.resolve(true) }
  const win = {
    getComputedStyle: (el) => (el === menu ? { position: 'fixed', positionAnchor: '--dsh-model-anchor' } : {}),
  }

  const bridge = createSessionModelPickerBridge({ doc, win, anchorEl: anchor, store, dirAccess })
  bridge.scan()

  // CSS-anchored DSH 0.3.0 menu updates maxHeight only and never overwrites top/bottom!
  assert.equal(menu.getAttribute('data-op-mp-enhanced'), '1')
  assert.equal(menu.style.maxHeight, '600px')
  assert.equal(menu.style.top, '')
  assert.equal(menu.style.bottom, '')

  // Transitioning into a plugin detail pane (role="group", tabindex="-1", no searchbox/menuitemradio) detaches cleanly!
  menu.setAttribute('role', 'group')
  menu.setAttribute('tabindex', '-1')
  while (menu.firstChild) menu.removeChild(menu.firstChild)
  const detailBody = doc.createElement('div')
  detailBody.textContent = 'Plugin detail pane'
  menu.appendChild(detailBody)
  bridge.scan()
  assert.equal(menu.getAttribute('data-op-mp-enhanced'), null, 'Must yield when menu drills into plugin detail pane')

  bridge.dispose()
})
