// Run against a built client in isolation. No DSH session, system clipboard or files.
import { createRequire } from 'node:module'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'

const { JSDOM } = createRequire(import.meta.url)('jsdom')
const source = readFileSync(process.argv[2] || new URL('../client.js', import.meta.url), 'utf8')
const observe = process.argv[3] === 'observe'
const picker = '#op-prism-artifacts'
const outline = '#op-prism-outline'

function exercise(name, test, expected) {
  const { window: w } = new JSDOM(`<!doctype html><body>
    <main data-session-id="a">
      <div data-chat-turn data-turn-id="first"><p data-user-message>Start</p></div>
      <div data-chat-turn data-turn-id="second"><p data-user-message data-message-id="m">Same prompt</p></div>
      <section data-presented-file>intro.md</section>
      <section data-presented-file data-file-path="/src/docs.md">docs.md</section>
    </main>
    <div data-composer-card data-session-id="a"><textarea>draft</textarea></div>
  </body>`, { runScripts: 'outside-only', pretendToBeVisual: true, url: 'https://example.invalid/' })
  const d = w.document, q = selector => d.querySelector(selector)
  const card = q('[data-composer-card]'), editor = q('textarea')
  const turns = [...d.querySelectorAll('[data-chat-turn]')]
  let factory, sid = 'a', redraw, sends = 0
  const inserted = [], scrolls = [], copies = [], tabs = []
  w.HTMLElement.prototype.getBoundingClientRect = function () {
    return { top: 24, left: 0, bottom: 48, height: 24, width: 80, right: 80 }
  }
  w.HTMLElement.prototype.getClientRects = function () { return [this.getBoundingClientRect()] }
  w.HTMLElement.prototype.scrollIntoView = function () { scrolls.push(this) }
  Object.defineProperty(w.navigator, 'clipboard', { value: { async writeText(value) { copies.push(value) } } })
  d.queryCommandSupported = cmd => cmd === 'insertText'
  d.execCommand = (cmd, _, path) => {
    const active = d.activeElement
    inserted.push([cmd, path])
    if (active.tagName === 'TEXTAREA') active.setRangeText(path)
    return true
  }
  d.addEventListener('submit', () => sends++)
  d.addEventListener('keydown', e => { if (e.key === 'Enter' && card.contains(e.target)) sends++ })
  w.localStorage.setItem('dsh.obsidianPrism.v1', JSON.stringify({
    enabled: true, language: 'en', overviewCardMode: 'always', turnOutline: true, composerDrafts: false,
  }))
  w.__ModuleLoader__ = { load(def) { factory = def.factory } }
  const open = () => q('.op-ov-all').click()
  const insert = () => [...d.querySelectorAll('.op-artifact-row button')].find(b => b.textContent === 'Insert path')
  const search = value => {
    const input = q(picker + ' input')
    input.value = value
    input.dispatchEvent(new w.Event('input'))
    return input
  }
  try {
    w.eval(source)
    factory(() => null).apply({ sidebarRight: {
      mounted: { getSnapshot: () => sid },
      openTabs: { getSnapshot: () => tabs, subscribe(f) { redraw = f; return () => {} } },
    } })
    d.dispatchEvent(new w.Event('DOMContentLoaded'))
    editor.setSelectionRange(2, 2)
    const result = test({ w, d, q, card, editor, turns, inserted, copies, scrolls, tabs, open, insert,
      search, redraw, switchSession() { sid = 'b' } })
    console.log(name, JSON.stringify(result))
    assert.equal(sends, 0)
    if (!observe) assert.deepEqual(result, expected, name)
  } finally {
    w.__dshObsidianPrismOwner?.dispose()
    w.close()
  }
}

for (const mode of ['normal', 'selected', 'aria-disabled', 'aria-readonly', 'hiddenTwin', 'foreignTwin', 'ambiguous',
  'lostLayout', 'focusHidden', 'focusForeign', 'focusTwin', 'focusSelection', 'focusSwitch', 'draftChanged']) {
  const allowed = ['normal', 'hiddenTwin', 'foreignTwin'].includes(mode)
  const offered = !['selected', 'aria-disabled', 'aria-readonly', 'ambiguous'].includes(mode)
  exercise('path: ' + mode, ({ card, editor, inserted, open, insert, switchSession }) => {
    const twin = () => {
      const other = card.cloneNode(true)
      card.before(other)
      return other
    }
    if (mode.startsWith('aria-')) card.setAttribute(mode, 'true')
    if (mode === 'selected') editor.setSelectionRange(1, 4)
    if (mode === 'hiddenTwin') twin().setAttribute('aria-hidden', 'true')
    if (mode === 'foreignTwin') twin().dataset.sessionId = 'b'
    if (mode === 'ambiguous') twin()
    open()
    const add = insert()
    if (mode === 'draftChanged') editor.value = 'restored'
    if (mode === 'lostLayout') editor.getClientRects = () => []
    editor.onfocus = () => {
      if (mode === 'focusHidden') card.setAttribute('aria-hidden', 'true')
      if (mode === 'focusForeign') card.dataset.sessionId = 'b'
      if (mode === 'focusTwin') twin()
      if (mode === 'focusSelection') editor.setSelectionRange(0, 3)
      if (mode === 'focusSwitch') switchSession()
    }
    add?.click()
    return [!!add, editor.value, inserted.length]
  }, [offered, allowed ? 'dr/src/docs.mdaft' : mode === 'draftChanged' ? 'restored' : 'draft', allowed ? 1 : 0])
}

for (const mode of ['stable', 'textReplaced', 'selected']) {
  exercise('rich: ' + mode, ({ d, editor, inserted, open, insert }) => {
    const rich = d.createElement('div')
    rich.setAttribute('contenteditable', 'true')
    rich.dataset.composerInput = ''
    rich.tabIndex = 0
    rich.textContent = 'draft'
    editor.replaceWith(rich)
    d.getSelection().collapse(rich.firstChild, 2)
    open()
    const add = insert()
    assert.ok(add)
    if (mode === 'textReplaced') rich.textContent = 'draft'
    if (mode === 'selected') {
      const focus = rich.focus.bind(rich)
      rich.focus = options => {
        focus(options)
        d.getSelection().selectAllChildren(rich)
        assert.equal(d.getSelection().isCollapsed, false)
      }
    }
    add.click()
    return inserted
  }, mode === 'stable' ? [['insertText', '/src/docs.md']] : [])
}

exercise('retain filtered results on refused insertion', ({ q, open, search, insert, editor, copies }) => {
  open()
  search('docs')
  editor.value = 'restored'
  insert().click()
  const buttons = [...q(picker).querySelectorAll('button')]
  buttons.find(b => b.textContent === 'Copy path')?.click()
  return [editor.value, q(picker + ' input').value, q(picker).querySelectorAll('.op-artifact-row').length,
    !!q(picker + ' [role="status"]').textContent, copies]
}, ['restored', 'docs', 1, true, ['/src/docs.md']])

exercise('open picker tracks sidebar changes', ({ q, d, open, search, tabs, redraw }) => {
  open()
  const input = search('guide')
  const count = () => q(picker).querySelectorAll('.op-artifact-row').length
  const counts = [count()]
  tabs.push({ tabId: 'doc', kind: 'editor', sessionId: 'a', title: 'guide.txt' })
  redraw()
  counts.push(count())
  const first = q('.op-artifact-row button')
  redraw()
  const unchanged = !!first && q('.op-artifact-row button') === first
  tabs[0].title = 'other.txt'
  redraw()
  counts.push(count())
  tabs[0].title = 'guide.txt'
  redraw()
  counts.push(count())
  tabs.pop()
  redraw()
  counts.push(count())
  return [counts, unchanged, input === d.activeElement, input.value]
}, [[0, 1, 0, 1, 0], true, true, 'guide'])

exercise('open picker tracks changed paths outside preview', ({ q, d, open, search, redraw, copies }) => {
  for (let i = 0; i < 9; i++) {
    const file = d.createElement('section')
    file.dataset.presentedFile = ''
    file.textContent = 'extra' + i
    file.dataset.filePath = '/src/old' + i
    q('main').append(file)
  }
  redraw()
  open()
  search('extra8')
  const row = () => q('.op-artifact-row')
  const old = row()
  q('main section:last-child').dataset.filePath = '/src/new'
  redraw()
  const updated = row().textContent.includes('/src/new')
  const copy = node => [...node.querySelectorAll('button')].find(b => b.textContent === 'Copy path').click()
  copy(old)
  const current = row()
  copy(current)
  return [updated, copies]
}, [true, ['/src/new']])

exercise('discard obsolete actions on refresh', ({ d, q, tabs, redraw, open, copies }) => {
  open()
  const oldCopy = [...q(picker).querySelectorAll('button')].find(b => b.textContent === 'Copy path')
  oldCopy.focus()
  tabs.push({ tabId: 'extra', title: 'extra', sessionId: 'a', kind: 'editor' })
  redraw()
  oldCopy.click()
  return [copies, q(picker + ' input') === d.activeElement]
}, [[], true])

for (const mode of ['stable', 'turnReused', 'messageReused', 'staleRow', 'staleClose']) {
  exercise('outline: ' + mode, ({ q, turns, scrolls }) => {
    const show = () => q('.op-ov-outline').click()
    show()
    const item = q(outline + ' .op-question-list button:last-child')
    if (mode === 'turnReused') turns[1].dataset.turnId = 'new-turn'
    if (mode === 'messageReused') turns[1].firstChild.dataset.messageId = 'new-message'
    const close = q(outline + ' header button')
    if (mode.startsWith('stale')) {
      close.click()
      show()
    }
    if (mode === 'staleClose') close.click()
    else item.click()
    return [scrolls.length, !!q(outline)]
  }, mode === 'stable' ? [1, false] : [0, true])
}

for (const key of ['ArrowDown', 'L']) {
  for (const mode of ['composing', 'legacy', 'normal']) {
    exercise('outline hotkey: ' + key + '/' + mode, ({ w, d, q, scrolls }) => {
      d.documentElement.getBoundingClientRect = () => ({ top: 0 })
      const event = new w.KeyboardEvent('keydown', {
        key, altKey: true, shiftKey: key === 'L', bubbles: true, cancelable: true,
        isComposing: mode === 'composing', keyCode: mode === 'legacy' ? 229 : 0,
      })
      d.body.dispatchEvent(event)
      return [event.defaultPrevented, scrolls.length, !!q(outline)]
    }, mode === 'normal' ? [true, key === 'L' ? 0 : 1, key === 'L'] : [false, 0, false])
  }
}

for (const mode of ['oldDismiss', 'oldCancel', 'currentDismiss']) {
  exercise('artifact picker: ' + mode, ({ w, q, open, search }) => {
    open()
    const previous = q(picker)
    const close = previous.querySelector('header button')
    close.click()
    open()
    const field = search('docs')
    if (mode === 'oldDismiss') close.click()
    if (mode === 'oldCancel') previous.dispatchEvent(new w.Event('cancel'))
    if (mode === 'currentDismiss') q(picker + ' header button').click()
    return [field.isConnected, q(picker + ' input')?.value || '']
  }, mode === 'currentDismiss' ? [false, ''] : [true, 'docs'])
}

exercise('return mark: old dismiss', ({ q }) => {
  const jump = () => q('.op-ov-item').click()
  jump()
  const dismiss = q('#op-reading-return button:last-child')
  jump()
  const current = q('#op-reading-return')
  dismiss.click()
  return current.isConnected
}, true)
