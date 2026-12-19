import { createRequire } from 'node:module'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const { JSDOM } = createRequire(import.meta.url)('jsdom')
const code = readFileSync(process.argv[2] || new URL('../client.js', import.meta.url), 'utf8')
const observe = process.argv[3] === 'observe'
const { window: w } = new JSDOM('<!doctype html><body></body>', { runScripts: 'outside-only', pretendToBeVisual: true, url: 'https://example.invalid/' })
const d = w.document
Object.assign(globalThis, { document: d, window: w, MutationObserver: w.MutationObserver, Event: w.Event, Range: w.Range, requestAnimationFrame: w.requestAnimationFrame.bind(w), cancelAnimationFrame: w.cancelAnimationFrame.bind(w), getComputedStyle: w.getComputedStyle.bind(w) })
const config = { enabled: true, language: 'en', contextTools: true }
const subs = new Set()
const store = { get: () => config, subscribe(fn) { subs.add(fn); return () => subs.delete(fn) } }
let factory
w.__ModuleLoader__ = { load(def) { factory = def.factory } }
const call = 'return createClientPlugin(React, BUNDLED_CSS, VERSION)'
const hooks = 'createContextAnnotationsController'
const src = code
new Function('window', src.replace(call, 'return { '+hooks+' }'))(w)
const { createContextAnnotationsController } = factory(() => null)
const ctrl = createContextAnnotationsController(store)
const turn = d.createElement('article')
turn.setAttribute('data-chat-turn', '')
const text = d.createElement('div')
text.className = 'markdown-body'
text.textContent = 'selected text'
turn.append(text)
d.body.append(turn)
w.HTMLElement.prototype.getBoundingClientRect = () => ({ width: 100, height: 20, top: 10, left: 10, bottom: 30, right: 110 })
w.Range.prototype.getBoundingClientRect = () => ({ width: 100, height: 20, top: 10, left: 10, bottom: 30, right: 110 })
const range = d.createRange()
range.selectNodeContents(text)
const selection = w.getSelection()
selection.removeAllRanges()
selection.addRange(range)
text.dispatchEvent(new w.MouseEvent('mouseup', { bubbles: true }))
await new Promise(resolve => setTimeout(resolve, 80))
const add = d.querySelector('.op-sel-row .op-sel-btn')
assert.ok(add, 'selection action pill')
add.click()
const input = d.querySelector('.op-sel-note-input')
assert.ok(input, 'inline note input')
input.focus()
input.dispatchEvent(new w.CompositionEvent('compositionstart', { bubbles: true }))
const event = new w.KeyboardEvent('keydown', { key: 'Enter', isComposing: true, bubbles: true, cancelable: true })
input.dispatchEvent(event)
const composing = { items: ctrl.getItems().length, inputStillOpen: !!d.querySelector('.op-sel-note-input'), defaultPrevented: event.defaultPrevented }
input.dispatchEvent(new w.CompositionEvent('compositionend', { bubbles: true }))
const normal = new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })
input.dispatchEvent(normal)
const result = { composing, normal: { items: ctrl.getItems().length, inputStillOpen: !!d.querySelector('.op-sel-note-input'), defaultPrevented: normal.defaultPrevented } }
console.log(JSON.stringify(result))
if (!observe) assert.deepEqual(result, { composing: { items: 0, inputStillOpen: true, defaultPrevented: false }, normal: { items: 1, inputStillOpen: false, defaultPrevented: true } })
ctrl.dispose()
w.close()