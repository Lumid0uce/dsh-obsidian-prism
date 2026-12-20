import { createRequire } from 'node:module'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'

const { JSDOM } = createRequire(import.meta.url)('jsdom')
const code = readFileSync(process.argv[2] || new URL('../client.js', import.meta.url), 'utf8')
const observe = process.argv[3] === 'observe'
const call = 'return createClientPlugin(React, BUNDLED_CSS, VERSION)'

function exercise(name, run, expected) {
  const { window: w } = new JSDOM('<!doctype html><body></body>', {
    runScripts: 'outside-only', pretendToBeVisual: true, url: 'https://example.invalid/',
  })
  const d = w.document
  let factory, sid = 'a'
  const listeners = new Set()
  const cfg = { enabled: true, contextTools: true, language: 'en' }
  const store = { get: () => cfg, subscribe: fn => { listeners.add(fn); return () => listeners.delete(fn) } }
  const ctx = {
    sidebarRight: {
      mounted: {
        getSnapshot: () => sid,
        subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn) },
      },
    },
  }
  w.__ModuleLoader__ = { load(def) { factory = def.factory } }
  try {
    w.eval(code.replace(call, 'return { createContextAnnotationsController }'))
    const { createContextAnnotationsController } = factory(() => null)
    const controller = createContextAnnotationsController(store, ctx)
    const switchSession = next => { sid = next; for (const fn of [...listeners]) fn() }
    const actual = run({ w, d, controller, switchSession, q: s => d.querySelector(s) })
    console.log(name, JSON.stringify(actual))
    if (!observe) assert.deepEqual(actual, expected, name)
    controller.dispose()
  } finally {
    w.__dshObsidianPrismOwner?.dispose()
    w.close()
  }
}

exercise('annotation basket clears on session switch', ({ controller, switchSession, q }) => {
  controller.addItem('session A quote', 'note A')
  const before = [controller.getItems().length, !!q('#dsh-prism-ann-basket')]
  switchSession('b')
  return [before, controller.getItems().length, !!q('#dsh-prism-ann-basket')]
}, [[1, true], 0, false])

exercise('new session can add independently', ({ controller, switchSession }) => {
  controller.addItem('session A quote')
  switchSession('b')
  controller.addItem('session B quote')
  return Array.from(controller.getItems(), item => item.quote)
}, ['session B quote'])

exercise('same session keeps annotations', ({ controller, switchSession }) => {
  controller.addItem('keep me')
  switchSession('a')
  return Array.from(controller.getItems(), item => item.quote)
}, ['keep me'])
