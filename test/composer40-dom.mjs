import { createRequire } from 'node:module'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const { JSDOM } = createRequire(import.meta.url)('jsdom')
const observe = process.argv.includes('observe')
const codePath = process.argv.slice(2).find(value => value.endsWith('client.js')) || new URL('../client.js', import.meta.url)
const code = readFileSync(codePath, 'utf8')
const { window: w } = new JSDOM('<!doctype html><body></body>', { runScripts: 'outside-only', pretendToBeVisual: true, url: 'https://example.invalid/' })
const d = w.document
Object.assign(globalThis, { document: d, window: w, localStorage: w.localStorage, MutationObserver: w.MutationObserver, Event: w.Event, HTMLTextAreaElement: w.HTMLTextAreaElement, Range: w.Range, requestAnimationFrame: w.requestAnimationFrame.bind(w), cancelAnimationFrame: w.cancelAnimationFrame.bind(w), getComputedStyle: w.getComputedStyle.bind(w) })
const config = { enabled: true, composerDrafts: true, contextGuard: false, language: 'en' }
const subs = new Set()
const store = { get: () => config, subscribe(fn) { subs.add(fn); return () => subs.delete(fn) } }
let factory
w.__ModuleLoader__ = { load(def) { factory = def.factory } }
const call = 'return createClientPlugin(React, BUNDLED_CSS, VERSION)'
const src = code
new Function('window', src.replace(call, 'return { createSessionGuardsController, loadComposerDraft }'))(w)
const { createSessionGuardsController, loadComposerDraft } = factory(() => null)
let sid = 'fixture-session'
const ctx = { sidebarRight: { mounted: { getSnapshot: () => sid } } }
const composer = d.createElement('section')
composer.setAttribute('data-composer-card', '')
const editor = d.createElement('textarea')
composer.append(editor)
d.body.append(composer)
const ctrl = createSessionGuardsController(store, ctx)
editor.value = 'draft before IME'
editor.dispatchEvent(new w.Event('input', { bubbles: true }))
await new Promise(resolve => setTimeout(resolve, 330))
const savedBefore = loadComposerDraft(w.localStorage, sid)
editor.value = ''
const legacy = new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })
Object.defineProperty(legacy, 'keyCode', { value: 229 })
editor.dispatchEvent(legacy)
await new Promise(resolve => setTimeout(resolve, 210))
const savedAfterLegacy = loadComposerDraft(w.localStorage, sid)
editor.value = ''
const normal = new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })
editor.dispatchEvent(normal)
await new Promise(resolve => setTimeout(resolve, 210))
const savedAfterNormal = loadComposerDraft(w.localStorage, sid)
const result = { savedBefore, legacyPrevented: legacy.defaultPrevented, savedAfterLegacy, normalPrevented: normal.defaultPrevented, savedAfterNormal }
console.log(JSON.stringify(result))
if (!observe) assert.deepEqual(result, { savedBefore: 'draft before IME', legacyPrevented: false, savedAfterLegacy: 'draft before IME', normalPrevented: false, savedAfterNormal: '' })
ctrl.dispose()
w.close()