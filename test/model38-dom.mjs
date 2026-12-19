// Exercise the built picker with an isolated DSH directory. No desktop or network I/O.
import { createRequire } from 'node:module'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'

const { JSDOM } = createRequire(import.meta.url)('jsdom')
const code = readFileSync(process.argv[2] || new URL('../client.js', import.meta.url), 'utf8')
const observe = process.argv[3] === 'observe'
const reasoning = (id, name) => ({ defaultEffort: id, efforts: [{ id, name }, { id: 'max', name: 'Max' }] })

async function exercise(test, select = () => true) {
  const { window: w } = new JSDOM(`<!doctype html><body>
    <div data-composer-card><textarea>draft</textarea>
      <button id="pick" aria-haspopup="menu" aria-controls="menu" aria-expanded="true">Boreal</button>
      <span id="anchor" hidden></span></div>
    <div role="group" data-model-menu aria-label="模型与推理等级" id="menu">
      <input role="searchbox" placeholder="搜索模型…">
      <div role="menu" aria-label="模型"><button role="menuitemradio">Boreal</button></div>
    </div></body>`, { url: 'https://example.invalid/', runScripts: 'outside-only', pretendToBeVisual: true })
  const d = w.document, q = s => d.querySelector(s)
  // Step the spring to rest without depending on wall-clock frame timing.
  let id = 0, time = 0
  const frames = new Map()
  w.requestAnimationFrame = fn => { frames.set(++id, fn); return id }
  w.cancelAnimationFrame = handle => frames.delete(handle)
  const settle = async () => {
    for (let i = 0; i < 40; i++) {
      await Promise.resolve()
      time += 1000 / 60
      for (const [handle, fn] of [...frames]) if (frames.delete(handle)) fn(time)
    }
  }
  const snap = {
    groups: [
      { id: 'p', name: 'First', models: [{ id: 'a', name: 'Atlas', reasoning: reasoning('old', 'Old') }] },
      { id: 'q', name: 'Second', models: [{ id: 'b', name: 'Boreal', reasoning: reasoning('low', 'Low') }] },
    ],
    current: { provider: 'q', model: 'b', reasoningEffort: 'low' },
  }
  let factory, mount, cleanup, notify
  const calls = []
  const react = {
    createElement() {}, useRef: () => ({ current: q('#anchor') }),
    useEffect(fn) { cleanup = fn() },
  }
  const slots = {
    inject: (_, fn) => fn(),
    register(entry, component) {
      if (entry.id === 'dsh-prism-model-picker') mount = component
      return () => {}
    },
  }
  const dir = {
    store: { getSnapshot: () => snap, subscribe(fn) { notify = fn; return () => {} } },
    load() {},
    select(payload) { calls.push(payload); return select(payload) },
  }
  try {
    w.localStorage.setItem('dsh.obsidianPrism.v1', JSON.stringify({
      enabled: true, language: 'zh-CN', unifiedModelPicker: true, overviewCardMode: 'off',
    }))
    w.__ModuleLoader__ = { load(o) { factory = o.factory } }
    w.eval(code)
    factory(() => react).apply({ slots, modelDirectories: { directoryFor: () => dir } })
    d.dispatchEvent(new w.Event('DOMContentLoaded'))
    mount({ sessionId: 'fixture-only' })
    await settle()
    const input = q('.op-mp-search-input')
    assert.ok(input, 'unified picker mounted')
    const search = value => {
      input.value = value
      input.dispatchEvent(new w.Event('input', { bubbles: true }))
    }
    const key = (key, flags = {}, el = input) => {
      const event = new w.KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...flags })
      el.dispatchEvent(event)
      return event.defaultPrevented
    }
    await test({ w, d, q, snap, calls, input, search, key, settle, refresh: async () => { notify(); await settle() } })
    assert.equal(q('textarea').value, 'draft')
  } finally {
    cleanup?.()
    w.__dshObsidianPrismOwner?.dispose()
    w.close()
  }
}

function report(label, result, expected) {
  console.log(label, JSON.stringify(result))
  if (!observe) assert.deepEqual(result, expected)
}

await exercise(async ({ d, w, calls, input, key, search }) => {
  let leaked = 0
  d.addEventListener('keydown', () => { leaked++ })
  input.focus()
  search('Atl')
  const enter = key('Enter', { isComposing: true })
  const arrow = key('ArrowDown', { keyCode: 229 })
  const focused = d.activeElement === input
  input.dispatchEvent(new w.CompositionEvent('compositionstart'))
  const escape = key('Escape')
  const bareEnter = key('Enter')
  input.dispatchEvent(new w.CompositionEvent('compositionend'))
  report('IME', { enter, arrow, focused, escape, bareEnter, query: input.value, calls: calls.length, leaked },
    { enter: false, arrow: false, focused: true, escape: false, bareEnter: false, query: 'Atl', calls: 0, leaked: 0 })
  const handled = key('Enter')
  report('normal Enter', { handled, calls: calls.length, model: calls[0]?.model }, { handled: true, calls: 1, model: 'a' })
  key('Escape')
  assert.equal(input.value, '')
  key('Escape')
  report('Escape propagated', leaked, 1)
})

await exercise(async ({ q, snap, input, search, calls, refresh }) => {
  const group = snap.groups[0], model = group.models[0]
  const row = q('[data-model="a"]')
  const track = q('.op-mp-track')
  snap.current.reasoningEffort = 'max'
  await refresh()
  assert.equal(q('[data-model="a"]'), row, 'changing active effort preserves list nodes')
  snap.current.reasoningEffort = 'low'
  await refresh()
  search('Vega')
  assert.equal(q('[data-model="a"]'), null)
  group.name = 'Updated'
  model.name = 'Vega'
  await refresh()
  report('directory rename', {
    provider: q('[data-provider-tab="p"]')?.textContent,
    filtered: q('[data-model="a"] .op-mp-row-name')?.textContent ?? null,
    query: input.value, sameInput: input === q('.op-mp-search-input'), sameTrack: track === q('.op-mp-track'),
  }, { provider: 'Updated', filtered: 'Vega', query: 'Vega', sameInput: true, sameTrack: true })
  search('')
  model.reasoning = reasoning('new', 'New')
  await refresh()
  q('[data-model="a"]').click()
  report('effort IDs', calls[0]?.reasoningEffort, 'new')
})

await exercise(async ({ q, snap, calls, refresh }) => {
  snap.groups[0].models[0].reasoning.defaultEffort = 'max'
  snap.groups[1].models[0].reasoning.efforts[0].name = 'Gentle'
  await refresh()
  const label = q('.op-mp-row-effort')?.textContent
  q('[data-model="a"]').click()
  report('labels and defaults', { label, effort: calls[0]?.reasoningEffort }, { label: 'Gentle', effort: 'max' })
})

for (const [mode, select] of [
  ['false', () => false],
  ['throw', () => { throw Error('fixture: unavailable') }],
  ['reject', () => Promise.reject(Error('fixture: refused'))],
]) {
  await exercise(async ({ q, settle, calls }) => {
    q('[data-model="a"]').click()
    await settle()
    const active = q('.op-mp-row[aria-checked="true"]')?.dataset.model
    q('[data-model="a"]').click()
    await settle()
    report('model ' + mode, { active, attempts: calls.length }, { active: 'b', attempts: 2 })
  }, select)
  await exercise(async ({ q, key, settle, calls }) => {
    key('ArrowRight', {}, q('.op-mp-track'))
    await settle()
    report('effort ' + mode, { badge: q('.op-mp-row-effort')?.textContent,
      track: q('.op-mp-track').getAttribute('aria-valuetext'), attempts: calls.length },
    { badge: 'Low', track: 'Low', attempts: 1 })
  }, select)
}

let rejectFirst
await exercise(async ({ q, settle, calls }) => {
  for (const id of ['a', 'b', 'a']) q('[data-model="' + id + '"]').click()
  rejectFirst(Error('fixture: first request failed late'))
  await settle()
  report('late failure', { active: q('.op-mp-row[aria-checked="true"]')?.dataset.model, attempts: calls.length },
    { active: 'a', attempts: 3 })
}, () => {
  if (!rejectFirst) return new Promise((_, reject) => { rejectFirst = reject })
  // Successful async host commands may return no value before the directory updates.
})
