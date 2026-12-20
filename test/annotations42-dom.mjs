// Synthetic message selection, IME events and clipboard only. No DSH or OS clipboard.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { readFileSync } from 'node:fs'
const { JSDOM } = createRequire(import.meta.url)('jsdom')
const code = readFileSync(process.argv[2] || new URL('../client.js', import.meta.url), 'utf8')
const observe = process.argv[3] === 'observe'
const call = 'return createClientPlugin(React, BUNDLED_CSS, VERSION)'
assert.ok(code.includes(call))

function exercise(name, test, expected) {
  const { window: w } = new JSDOM(`<!doctype html><body>
    <article data-chat-turn><div class="markdown-body" id="one">alpha message</div></article>
    <article data-chat-turn><div class="markdown-body" id="two">beta message</div></article>
    <aside>sidebar text</aside><div data-composer-card><textarea>draft</textarea></div>
  </body>`, { runScripts: 'outside-only', pretendToBeVisual: true, url: 'https://example.invalid/' })
  const d = w.document, q = s => d.querySelector(s)
  const writes = [], pending = new Map()
  let controller, factory, seq = 0
  // Advance only this isolated controller's timers, without wall-clock delays.
  w.setTimeout = fn => { pending.set(++seq, fn); return seq }
  w.clearTimeout = key => pending.delete(key)
  const advance = () => {
    for (const [key, fn] of [...pending]) if (pending.delete(key)) fn()
  }
  Object.defineProperty(w.navigator, 'clipboard', { value: { async writeText(value) { writes.push(value) } } })
  w.Range.prototype.getBoundingClientRect = () => ({ left: 20, top: 80, width: 150, height: 20 })
  const select = (from, to = from) => {
    const range = d.createRange()
    range.setStart(q(from).firstChild, 0)
    range.setEnd(q(to).firstChild, 5)
    const sel = w.getSelection()
    sel.removeAllRanges()
    sel.addRange(range)
  }
  const mouse = (el, type, button = 0) =>
    el.dispatchEvent(new w.MouseEvent(type, { button, bubbles: true, cancelable: true }))
  const key = (el, key, props = {}) =>
    !el.dispatchEvent(new w.KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...props }))
  const openNote = () => {
    select('#one')
    mouse(q('#one'), 'mouseup')
    advance()
    q('.op-sel-row .op-sel-btn').click()
    const input = q('.op-sel-note-input')
    input.value = '未完成的批注'
    return input
  }
  try {
    w.__ModuleLoader__ = { load(def) { factory = def.factory } }
    w.eval(code.replace(call, 'return { createContextAnnotationsController }'))
    const { createContextAnnotationsController } = factory(() => null)
    const cfg = { enabled: true, contextTools: true, language: 'zh-CN' }
    controller = createContextAnnotationsController({ get: () => cfg, subscribe: () => () => {} })
    const actual = test({ w, d, q, select, mouse, key, advance, openNote, writes, controller })
    console.log(name, JSON.stringify(actual))
    if (!observe) assert.deepEqual(actual, expected)
    assert.equal(q('textarea').value, 'draft')
  } finally {
    controller?.dispose()
    w.close()
  }
}

for (const mode of ['isComposing', 'legacy', 'compositionstart']) {
  exercise('Escape ' + mode, ({ w, d, key, openNote, controller }) => {
    const input = openNote()
    if (mode === 'compositionstart') input.dispatchEvent(new w.CompositionEvent('compositionstart'))
    const blocked = key(input, 'Escape', mode === 'legacy' ? { keyCode: 229 } : { isComposing: mode === 'isComposing' })
    const kept = input.isConnected && d.activeElement === input && input.value === '未完成的批注'
    input.dispatchEvent(new w.CompositionEvent('compositionend'))
    const cancelled = input.isConnected && key(input, 'Escape') && !input.isConnected
    return { blocked, kept, cancelled, notes: controller.getItems().length }
  }, { blocked: false, kept: true, cancelled: true, notes: 0 })
}

exercise('detached note', ({ key, openNote, controller }) => {
  const input = openNote()
  const confirm = input.nextElementSibling
  key(input, 'Enter')
  confirm.click()
  return controller.getItems().length
}, 1)

for (const [source, end, target, expected] of [
  ['#one', '#one', '#one', 'alpha'],
  ['#one', '#one', '#two', 'beta message'],
  ['aside', 'aside', '#two', 'beta message'],
  ['#one', '#two', '#two', 'beta message'],
]) {
  exercise('copy ' + [source, end, target].join('/'), ({ q, select, mouse, writes }) => {
    select(source, end)
    mouse(q(target), 'contextmenu', 2)
    q('.op-ctx-item').click()
    return writes
  }, [expected])
}

for (const mode of ['right', 'menu', 'outside', 'escape', 'left']) {
  exercise('selection ' + mode, ({ q, select, mouse, key, advance }) => {
    select('#one')
    mouse(q('#one'), 'mouseup', mode === 'right' ? 2 : 0)
    if (mode === 'menu') mouse(q('#one'), 'contextmenu', 2)
    if (mode === 'outside') mouse(q('aside'), 'pointerdown')
    if (mode === 'escape') key(q('#one'), 'Escape')
    advance()
    return { pill: !!q('#dsh-prism-sel-pill'), menu: !!q('#dsh-prism-ctx-menu') }
  }, { pill: mode === 'left', menu: mode === 'menu' })
}
