// Built Studio regression fixture. All keyboard, pointer, storage and focus state
// is local to an isolated jsdom window; no native input or running DSH is used.
import { createRequire } from 'node:module'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'

const { JSDOM } = createRequire(import.meta.url)('jsdom')
const src = readFileSync(process.argv[2] || new URL('../client.js', import.meta.url), 'utf8')
const observe = process.argv[3] === 'observe'
const original = 'ctrl+alt+shift+p'

function exercise(name, run, expected) {
  const { window: w } = new JSDOM('<!doctype html><body><textarea></textarea></body>', {
    runScripts: 'outside-only', pretendToBeVisual: true, url: 'https://example.invalid/',
  })
  const d = w.document
  w.innerWidth = 1440
  w.innerHeight = 900
  w.localStorage.setItem('dsh.obsidianPrism.v1', JSON.stringify({
    language: 'en', panelShortcut: original, studioPlacement: 'right', studioWidth: 480,
    wallpaperOpacity: 50, composerDrafts: false, motionLevel: 'off',
  }))
  let factory
  w.__ModuleLoader__ = { load(def) { factory = def.factory } }
  try {
    w.eval(src)
    factory(() => null).apply({})
    d.dispatchEvent(new w.Event('DOMContentLoaded'))
    const api = w.__dshObsidianPrism
    api.openStudio()
    const root = d.querySelector('#dsh-prism-studio-host').shadowRoot
    const q = selector => root.querySelector(selector)
    const tab = n => root.querySelectorAll('.nav-btn')[n - 1].click()
    const config = () => api.getConfig()
    const key = (node, key, opts = {}) => {
      const ev = new w.KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, composed: true, ...opts })
      node.dispatchEvent(ev)
      return ev.defaultPrevented
    }
    const emit = (node, type) => node.dispatchEvent(new w.Event(type, { bubbles: true }))
    const result = run({ w, d, api, root, q, tab, config, key, emit })
    console.log(name, JSON.stringify(result))
    if (!observe) assert.deepEqual(result, expected, name)
  } finally {
    w.__dshObsidianPrismOwner?.dispose()
    w.close()
  }
}

for (const mode of ['Enter', 'ArrowDown', 'Escape', 'chord', 'legacy', 'flag', 'ended', 'blur']) {
  exercise('search: ' + mode, ({ q, key, emit }) => {
    const input = q('.op-settings-search')
    input.focus()
    input.value = '改键'
    emit(input, 'input')
    const before = input.getAttribute('aria-activedescendant')
    assert.ok(before)
    if (mode !== 'flag' && mode !== 'legacy') emit(input, 'compositionstart')
    if (mode === 'ended') emit(input, 'compositionend')
    if (mode === 'blur') { input.blur(); input.focus() }
    const flags = mode === 'chord' ? { ctrlKey: true, altKey: true, shiftKey: true }
      : mode === 'flag' ? { isComposing: true } : mode === 'legacy' ? { keyCode: 229 } : {}
    const k = mode === 'chord' ? 'P' : ['ArrowDown', 'Escape'].includes(mode) ? mode : 'Enter'
    const handled = key(input, k, flags)
    return [handled, input.isConnected, input.value, input.isConnected && before === input.getAttribute('aria-activedescendant'),
      !!q('.op-shortcut-row.search-mark')]
  }, ['ended', 'blur'].includes(mode) ? [true, false, '改键', false, true] : [false, true, '改键', true, false])
}

for (const mode of ['normal', 'search', 'css', 'outside', 'detached', 'repeated', 'tab', 'escape']) {
  exercise('recorder: ' + mode, ({ q, d, key, config, tab }) => {
    tab(6)
    const record = q('.op-shortcut-row button')
    record.focus()
    if (mode === 'detached') tab(1)
    record.click()
    const target = mode === 'search' ? q('.op-settings-search') : mode === 'css' ? q('.css-editor')
      : ['outside', 'detached'].includes(mode) ? d.querySelector('textarea') : record
    target.focus()
    if (mode === 'tab') key(target, 'Tab')
    if (mode === 'escape') key(target, 'Escape')
    const consumed = key(target, 'i', { ctrlKey: true, repeat: mode === 'repeated' })
    return [consumed, config().panelShortcut, !!q('.dock')]
  }, mode === 'normal' ? [true, 'ctrl+i', true] : [false, original, true])
}

exercise('recorder: obsolete reset', ({ q, tab, config }) => {
  tab(6)
  const oldReset = q('.op-shortcut-row button:nth-child(2)')
  tab(1)
  oldReset.click()
  return config().panelShortcut
}, original)

exercise('recorder: obsolete undo', ({ q, tab, config, key }) => {
  tab(6)
  const record = k => {
    const button = q('.op-shortcut-row button')
    button.focus()
    button.click()
    key(button, k, { ctrlKey: true })
  }
  record('i')
  const oldUndo = q('.undo-shortcut')
  record('j')
  oldUndo.click()
  return config().panelShortcut
}, 'ctrl+j')

for (const mode of ['pointerup', 'cancel', 'lostCapture', 'blur', 'tab', 'close', 'oldInput', 'keyboard']) {
  exercise('slider: ' + mode, ({ api, q, root, tab, emit, config }) => {
    tab(2)
    const slider = q('.slider')
    slider.focus()
    if (mode !== 'keyboard') emit(slider, 'pointerdown')
    slider.value = '63'
    emit(slider, 'input')
    assert.equal(config().wallpaperOpacity, 63)
    if (mode === 'pointerup') emit(slider, 'pointerup')
    if (mode === 'cancel') emit(slider, 'pointercancel')
    if (mode === 'lostCapture') emit(slider, 'lostpointercapture')
    if (mode === 'blur') slider.blur()
    if (mode === 'keyboard') emit(slider, 'change')
    if (mode === 'tab' || mode === 'oldInput') { tab(1); tab(2) }
    if (mode === 'close') { api.closeStudio(); api.openStudio() }
    if (mode === 'oldInput') { slider.value = '88'; emit(slider, 'input') }
    const focusOk = mode !== 'keyboard' || root.activeElement === q('.slider')
    const value = config().wallpaperOpacity
    api.updateConfig({ wallpaperOpacity: 71 })
    return [value, q('.slider').value, focusOk]
  }, [63, '71', true])
}

for (const end of ['pointerup', 'lostpointercapture']) {
  exercise('defer external update: ' + end, ({ api, q, tab, emit }) => {
    tab(2)
    const slider = q('.slider')
    emit(slider, 'pointerdown')
    api.updateConfig({ wallpaperOpacity: 77 })
    const held = slider.isConnected && slider.value === '50'
    emit(slider, end)
    return [held, q('.slider').value]
  }, [true, '77'])
}

for (const mode of ['finish', 'cancel', 'lostCapture', 'secondMove', 'secondRelease', 'secondDown', 'secondCancel', 'detached', 'keyboard']) {
  exercise('width: ' + mode, ({ q, key, config, tab }) => {
    const grip = q('.dock-resize')
    grip.setPointerCapture = () => {}
    q('.dock').getBoundingClientRect = () => ({ width: 480 })
    if (mode === 'keyboard') key(grip, 'ArrowLeft')
    else {
      grip.onpointerdown({ button: 0, clientX: 600, pointerId: 7 })
      grip.onpointermove({ clientX: 560, pointerId: 7 })
      assert.equal(grip.getAttribute('aria-valuenow'), '520')
      if (mode === 'detached') tab(2)
      if (mode === 'secondDown') {
        grip.onpointerdown({ button: 0, clientX: 800, pointerId: 8 })
        grip.onpointermove({ clientX: 820, pointerId: 8 })
      }
      if (mode === 'secondCancel') grip.onpointercancel({ pointerId: 8 })
      if (mode === 'secondMove') grip.onpointermove({ clientX: 700, pointerId: 8 })
      if (mode === 'secondRelease') grip.onpointerup({ pointerId: 8 })
      if (mode === 'cancel' || mode === 'secondRelease') grip.onpointercancel({ pointerId: 7 })
      else if (mode === 'lostCapture') grip.onlostpointercapture({ pointerId: 7 })
      else grip.onpointerup({ pointerId: 7 })
    }
    return [config().studioWidth, q('.dock-resize').getAttribute('aria-valuenow')]
  }, mode === 'keyboard' ? [490, '490'] : ['finish', 'secondMove', 'secondDown', 'secondCancel'].includes(mode) ? [520, '520'] : [480, '480'])
}

exercise('width: capture refused', ({ q, config }) => {
  const grip = q('.dock-resize')
  grip.setPointerCapture = () => { throw new Error('no active pointer') }
  q('.dock').getBoundingClientRect = () => ({ width: 480 })
  try { grip.onpointerdown({ button: 0, clientX: 600, pointerId: 5 }) } catch { return 'threw' }
  grip.onpointermove({ clientX: 560, pointerId: 5 })
  grip.onpointerup({ pointerId: 5 })
  return config().studioWidth
}, 480)

for (const mode of ['same', 'permuted', 'spacing', 'distinct']) {
  exercise('import: ' + mode, ({ w, root, tab, config }) => {
    tab(6)
    const toggleShortcut = { same: 'ctrl+alt+k', permuted: 'ALT+CTRL+K', spacing: 'alt + ctrl + k', distinct: 'ctrl+alt+u' }[mode]
    w.prompt = () => JSON.stringify({ panelShortcut: 'ctrl+alt+k', toggleShortcut })
    ;[...root.querySelectorAll('button')].find(button => button.textContent === 'Import JSON').click()
    return [config().panelShortcut, config().toggleShortcut]
  }, mode === 'distinct' ? ['ctrl+alt+k', 'ctrl+alt+u'] : [original, 'ctrl+alt+shift+x'])
}

exercise('recorder: different modifier order', ({ q, tab, api, config, key }) => {
  api.updateConfig({ toggleShortcut: 'ALT+CTRL+I' })
  tab(6)
  const record = q('.op-shortcut-row button')
  record.click()
  key(record, 'i', { ctrlKey: true, altKey: true })
  return [config().panelShortcut, config().toggleShortcut]
}, [original, 'ALT+CTRL+I'])

exercise('recorder: different modifiers', ({ q, tab, api, config, key }) => {
  api.updateConfig({ toggleShortcut: 'ALT+META+I' })
  tab(6)
  const record = q('.op-shortcut-row button')
  record.click()
  key(record, 'i', { ctrlKey: true, altKey: true })
  return [config().panelShortcut, config().toggleShortcut]
}, ['ctrl+alt+i', 'ALT+META+I'])
