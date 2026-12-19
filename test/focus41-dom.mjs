import { createRequire } from 'node:module'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const { JSDOM } = createRequire(import.meta.url)('jsdom')
const observe = process.argv.includes('observe')
const codePath = process.argv.slice(2).find(value => value.endsWith('client.js')) || new URL('../client.js', import.meta.url)
const code = readFileSync(codePath, 'utf8')
const { window: w } = new JSDOM('<!doctype html><body></body>', { runScripts: 'outside-only', pretendToBeVisual: true, url: 'https://example.invalid/' })
const d = w.document
Object.assign(globalThis, { document: d, window: w, localStorage: w.localStorage, MutationObserver: w.MutationObserver, Event: w.Event, CustomEvent: w.CustomEvent, requestAnimationFrame: w.requestAnimationFrame.bind(w), cancelAnimationFrame: w.cancelAnimationFrame.bind(w), getComputedStyle: w.getComputedStyle.bind(w) })
const config = { enabled: true, strictInputFocus: true, batterySaver: false, middleAutoscroll: false }
const subs = new Set()
const store = { get: () => config, subscribe(fn) { subs.add(fn); return () => subs.delete(fn) } }
let factory
w.__ModuleLoader__ = { load(def) { factory = def.factory } }
const src = code
new Function('window', src.replace('return createClientPlugin(React, BUNDLED_CSS, VERSION)', 'return { createUxEnhancementsController }'))(w)
const { createUxEnhancementsController } = factory(() => null)
const composer = d.createElement('section')
composer.setAttribute('data-composer-card', '')
const editor = d.createElement('textarea')
composer.append(editor)
d.body.append(composer)
const ctrl = createUxEnhancementsController(store)
editor.dispatchEvent(new w.MouseEvent('pointerdown', { bubbles: true }))
editor.focus()
const legacy = new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })
Object.defineProperty(legacy, 'keyCode', { value: 229 })
editor.dispatchEvent(legacy)
editor.dispatchEvent(new w.FocusEvent('focusin', { bubbles: true }))
const result = { focusedAfterLegacy: d.activeElement === editor, legacyPrevented: legacy.defaultPrevented }
console.log(JSON.stringify(result))
if (!observe) assert.deepEqual(result, { focusedAfterLegacy: true, legacyPrevented: false })
ctrl.dispose()
w.close()