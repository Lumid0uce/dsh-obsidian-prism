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
const doc = createMockDoc()
const composer = doc.createElement('div')
composer.setAttribute('data-composer-card', '')
const trigger = doc.createElement('button')
trigger.setAttribute('aria-haspopup', 'menu')
trigger.setAttribute('aria-expanded', 'true')
trigger.setAttribute('aria-controls', 'model-menu-tabs')
const triggerName = doc.createElement('span')
triggerName.textContent = 'DeepSeek-V4'
trigger.appendChild(triggerName)
const anchor = doc.createElement('span')
composer.appendChild(trigger)
composer.appendChild(anchor)
doc.body.appendChild(composer)

const menu = doc.createElement('div')
menu.setAttribute('id', 'model-menu-tabs')
menu.setAttribute('role', 'menu')
const nativeRow = doc.createElement('button')
nativeRow.setAttribute('role', 'menuitem')
const nativeLabel = doc.createElement('span')
nativeLabel.textContent = '模型'
nativeRow.appendChild(nativeLabel)
menu.appendChild(nativeRow)
doc.body.appendChild(menu)

const snapshot = {
  current: { provider: 'deepseek', model: 'ds-v4', reasoningEffort: 'high' },
  groups: [
    { id: 'deepseek', name: 'DeepSeek', models: [{ id: 'ds-v4', name: 'DeepSeek-V4', reasoning: { efforts: [{ id: 'low', name: 'Low' }, { id: 'high', name: 'High' }] } }] },
    { id: 'anthropic', name: 'Anthropic', models: [{ id: 'claude-sonnet', name: 'Claude Sonnet', reasoning: { efforts: [{ id: 'medium', name: 'Medium' }, { id: 'high', name: 'High' }] } }] },
  ],
}
const store = { get: () => ({ ...DEFAULT_CONFIG }), subscribe: () => () => {} }
const dirAccess = { getSnapshot: () => snapshot, subscribe: () => () => {}, load: () => {}, select: () => Promise.resolve(true) }
const bridge = createSessionModelPickerBridge({ doc, win: {}, anchorEl: anchor, store, dirAccess })
bridge.scan()

const tabs = menu.firstChild.children[2]
if (!tabs || tabs.children.length !== 3) throw new Error(`provider tabs missing: ${tabs?.children?.length}`)
const all = tabs.children[0]
const first = tabs.children[1]
const second = tabs.children[2]
const key = (el, name) => el.dispatchEvent({ type: 'keydown', key: name, preventDefault() {}, stopPropagation() {} })
if (all.getAttribute('aria-selected') !== 'true' || all.getAttribute('tabindex') !== '0') throw new Error('All tab must start selected and tabbable')
if (first.getAttribute('tabindex') !== '-1' || second.getAttribute('tabindex') !== '-1') throw new Error('Inactive tabs must be roving-tabindex disabled')
key(all, 'ArrowRight')
if (first.getAttribute('aria-selected') !== 'true' || first.getAttribute('tabindex') !== '0') throw new Error('ArrowRight must select first provider')
if (menu.firstChild.children[3].children.length !== 1) throw new Error('First provider filter did not narrow models')
key(first, 'ArrowRight')
if (second.getAttribute('aria-selected') !== 'true' || second.getAttribute('tabindex') !== '0') throw new Error('ArrowRight must select second provider')
key(second, 'Home')
if (all.getAttribute('aria-selected') !== 'true' || all.getAttribute('tabindex') !== '0') throw new Error('Home must return to All')
key(all, 'ArrowLeft')
if (second.getAttribute('aria-selected') !== 'true' || second.getAttribute('tabindex') !== '0') throw new Error('ArrowLeft must wrap to last provider')
bridge.dispose()
console.log('provider tab keyboard navigation + roving tabindex passed')
