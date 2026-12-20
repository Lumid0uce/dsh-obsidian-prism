import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { readFileSync } from 'node:fs'
import { duplicateWallpaperIds } from '../src/client/features/wallpaper.js'

const { JSDOM } = createRequire(import.meta.url)('jsdom')
const code = readFileSync(process.argv[2] || new URL('../client.js', import.meta.url), 'utf8')
const call = 'return createClientPlugin(React, BUNDLED_CSS, VERSION)'
assert.ok(code.includes(call))
assert.deepEqual(duplicateWallpaperIds([{ id: 'old', name: 'same.png' }, { id: 'other', name: 'x.png' }], 'same.png'), ['old'])

const { window: w } = new JSDOM('<!doctype html><body><article data-chat-turn><p id="turn">alpha message</p></article></body>', {
  runScripts: 'outside-only',
  pretendToBeVisual: true,
  url: 'https://example.invalid/',
})
const d = w.document
const pending = new Map()
let seq = 0
let cleared = 0
w.setTimeout = (fn) => { const id = ++seq; pending.set(id, fn); return id }
w.clearTimeout = (id) => { if (pending.delete(id)) cleared++ }
let factory
w.__ModuleLoader__ = { load(def) { factory = def.factory } }
w.eval(code.replace(call, 'return { createContextAnnotationsController }'))
const { createContextAnnotationsController } = factory(() => null)
const controller = createContextAnnotationsController({
  get: () => ({ enabled: true, contextTools: true, language: 'en' }),
  subscribe: () => () => {},
})
const turn = d.querySelector('#turn')
turn.dispatchEvent(new w.MouseEvent('mouseup', { button: 0, bubbles: true, cancelable: true }))
controller.dispose()
console.log(JSON.stringify({ pendingAfterDispose: pending.size, selectionTimerClears: cleared }))
assert.equal(pending.size, 0)
assert.equal(cleared, 1)
w.close()
