// Fake host, selection, clipboard and execCommand. Never touch a user's draft.
import { createRequire } from 'node:module'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const { JSDOM } = createRequire(import.meta.url)('jsdom')
const code = readFileSync(process.argv[2] || new URL('../client.js', import.meta.url), 'utf8')
const observe = process.argv[3] === 'observe'

async function run(mode) {
  const { window: w } = new JSDOM('<!doctype html><body><input id="elsewhere" value="unrelated"></body>',
    { runScripts: 'outside-only', pretendToBeVisual: true, url: 'https://example.invalid/' })
  const d = w.document
  let session = 'here', factory, controller, commands = 0, attempted = 0
  const ctx = { sidebarRight: { mounted: { getSnapshot: () => session } } }
  const make = (id, rich = false) => {
    const card = d.createElement('section')
    card.dataset.composerCard = ''
    card.dataset.sessionId = id
    const el = d.createElement(rich ? 'div' : 'textarea')
    if (rich) {
      el.tabIndex = 0
      el.setAttribute('contenteditable', 'true')
      el.dataset.composerInput = ''
    }
    el.textContent = 'draft'
    card.append(el)
    d.body.append(card)
    return el
  }
  Object.defineProperty(w.navigator, 'clipboard', { value: {
    async writeText() { attempted++; throw Error('fixture: unavailable clipboard') },
  } })
  d.execCommand = () => { commands++; return true }
  try {
    w.__ModuleLoader__ = { load(def) { factory = def.factory } }
    w.eval(code.replace('return createClientPlugin(React, BUNDLED_CSS, VERSION)', 'return { createContextAnnotationsController }'))
    const { createContextAnnotationsController } = factory(() => null)
    controller = createContextAnnotationsController({
      get: () => ({ enabled: true, contextTools: true, language: 'en' }), subscribe: () => () => {},
    }, ctx)
    const multiple = ['hidden', 'aria-hidden', 'inert', 'foreign', 'ambiguous'].includes(mode)
    const other = multiple ? make(mode === 'foreign' ? 'there' : 'here') : null
    if (['hidden', 'aria-hidden', 'inert'].includes(mode)) other.parentElement.setAttribute(mode, 'true')
    const rich = ['refusedFocus', 'range', 'caret'].includes(mode)
    const input = make('here', rich)
    const unrelated = d.querySelector('#elsewhere')
    unrelated.focus()
    if (mode === 'refusedFocus') input.focus = () => {}
    if (mode === 'switch') input.addEventListener('focus', () => { session = 'there' })
    if (mode === 'detach') input.addEventListener('focus', () => input.remove())
    if (mode === 'range' || mode === 'caret') {
      // jsdom collapses the selection after invoking the focus listeners.
      input.focus()
      const range = d.createRange()
      range.selectNodeContents(input)
      if (mode === 'caret') range.collapse(false)
      const selection = w.getSelection()
      selection.removeAllRanges()
      selection.addRange(range)
      assert.equal(selection.isCollapsed, mode === 'caret')
    }
    controller.addItem('sample', 'annotation')
    d.querySelector('.op-ann-fill').click()
    await new Promise(resolve => setImmediate(resolve))
    assert.equal(unrelated.value, 'unrelated')
    const result = [other ? other.value !== 'draft' : false, !rich && input.value !== 'draft',
      commands, attempted, controller.getItems().length]
    console.log(mode, JSON.stringify(result))
    if (!observe) {
      // foreign change, intended change, insertText calls, copy attempts, retained notes
      if (mode === 'caret') assert.deepEqual(result, [false, false, 1, 0, 0])
      else if (mode === 'switch') assert.deepEqual(result, [false, false, 0, 1, 0])
      else if (['normal', 'hidden', 'aria-hidden', 'inert', 'foreign'].includes(mode))
        assert.deepEqual(result, [false, true, 0, 0, 0])
      else assert.deepEqual(result, [false, false, 0, 1, 1])
    }
  } finally {
    controller?.dispose()
    w.close()
  }
}

for (const mode of ['normal', 'hidden', 'aria-hidden', 'inert', 'foreign', 'ambiguous', 'switch',
  'detach', 'refusedFocus', 'range', 'caret']) await run(mode)
