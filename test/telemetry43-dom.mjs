// Built plugin with two isolated DSH sessions, fake clock and clipboard. No host I/O.
import { createRequire } from 'node:module'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'

const { JSDOM } = createRequire(import.meta.url)('jsdom')
const code = readFileSync(process.argv[2] || new URL('../client.js', import.meta.url), 'utf8')
const observe = process.argv[3] === 'observe'
const settle = () => new Promise(resolve => setImmediate(resolve))

async function exercise(name, fn, expected) {
  const { window: w } = new JSDOM(`<!doctype html><body>
    <div data-composer-card data-session-id="a" id="card"><textarea></textarea><span id="anchor"></span></div>
  </body>`, { runScripts: 'outside-only', pretendToBeVisual: true, url: 'https://example.invalid/' })
  const d = w.document, q = selector => d.querySelector(selector)
  const card = q('#card'), editor = q('textarea')
  const guard = () => q('.op-cg-btn'), pulse = () => q('.op-pulse-compact')
  let sid = 'a', factory, bridge, refs = 0, seq = 0
  const subs = new Set(), cleanups = [], intervals = new Map(), timers = new Map()
  w.setInterval = (cb, ms) => { intervals.set(++seq, { cb, ms }); return seq }
  w.clearInterval = id => intervals.delete(id)
  w.setTimeout = (cb, ms) => { timers.set(++seq, { cb, ms }); return seq }
  w.clearTimeout = id => timers.delete(id)
  w.requestAnimationFrame = () => ++seq
  w.cancelAnimationFrame = () => {}
  const tick = () => {
    const active = [...intervals.values()].filter(t => t.ms === 2200)
    assert.equal(active.length, 1)
    active[0].cb()
  }
  w.HTMLCanvasElement.prototype.getContext = () => new Proxy({}, { get: () => () => {} })
  const copies = [], clipboard = { async writeText(s) { copies.push(s) } }
  Object.defineProperty(w.navigator, 'clipboard', { value: clipboard })
  const stats = { ttftMs: 250, ttftSteps: 1, llmMs: 1250, toolMs: 600, decodeMs: 1000, decodeTokens: 10 }
  const usage = { uncachedInputTokens: 75, cacheReadTokens: 25, outputTokens: 100 }
  const pressure = { projectedTokens: 9000, contextWindow: 10000 }
  const timeline = { model: 'Model A' }
  const row = { projectionValues: { sessionStats: stats, contextPressure: pressure, tokenUsage: usage, contextTimeline: timeline } }
  const ctx = {
    slots: { inject: (_, f) => f(), register(desc, component) {
      if (desc.id === 'dsh-prism-session-telemetry') bridge = component
    } },
    sidebarRight: { mounted: { getSnapshot: () => sid } },
    sessions: { list: {
      getSnapshot: () => ({ byId: { a: row, b: row } }),
      subscribe(f) { subs.add(f); return () => subs.delete(f) },
    } },
  }
  const react = {
    createElement() {}, useRef: current => ({ current: refs++ === 0 ? q('#anchor') : current }),
    useCallback: f => f, useEffect: f => cleanups.push(f()),
    useState: init => [typeof init === 'function' ? init() : true, () => {}],
  }
  const activate = (next, notify = true) => {
    sid = next
    if (notify) for (const f of subs) f()
  }
  const extra = (id, attr) => {
    const node = d.createElement('section')
    node.dataset.composerCard = ''
    node.dataset.sessionId = id
    if (attr) node.setAttribute(attr, 'true')
    const input = d.createElement('textarea')
    node.append(input)
    card.before(node)
    return input
  }
  if (!name.startsWith('no dock')) {
    card.insertAdjacentHTML('afterend', '<div data-composer-dock><button data-composer-stat>90%</button></div>')
  }
  if (name === 'no dock: other progress') card.insertAdjacentHTML('afterend', '<button id="progress">Upload 90%</button>')
  let sends = 0
  d.addEventListener('keydown', () => { sends++ })
  d.addEventListener('submit', () => { sends++ })
  w.localStorage.setItem('dsh.obsidianPrism.vialMode.v1', 'bar')
  w.localStorage.setItem('dsh.obsidianPrism.v1', JSON.stringify({
    enabled: true, contextGuard: true, contextGuardThreshold: 75, language: 'en', composerDrafts: false,
    motionLevel: 'off', overviewCardMode: 'off', wallpaperMica: false,
  }))
  w.__ModuleLoader__ = { load(def) { factory = def.factory } }
  try {
    w.eval(code)
    factory(() => react).apply(ctx)
    d.dispatchEvent(new w.Event('DOMContentLoaded'))
    bridge({ sessionId: 'a' })
    assert.ok(guard() && pulse(), 'both compact actions mounted')
    const actual = await fn({ w, d, q, card, editor, guard, pulse, activate, extra, copies, clipboard,
      tick, stats, usage, pressure, timeline, row, timers })
    console.log(name, JSON.stringify(actual))
    assert.equal(sends, 0, 'never synthesize submission')
    if (!observe) assert.deepEqual(actual, expected)
  } finally {
    for (const cleanup of cleanups.reverse()) cleanup?.()
    w.__dshObsidianPrismOwner?.dispose()
    w.close()
  }
}

await exercise('no dock: action', async ({ q, guard, editor }) => {
  const captured = q('[data-op-pulse-footer]')?.id || ''
  guard().click()
  await settle()
  return [captured, editor.value, !!guard()]
}, ['', '/compact', false])

await exercise('no dock: dismiss', ({ q, guard }) => {
  q('.op-cg-close').click()
  return !!guard()
}, false)

await exercise('no dock: other progress', ({ q, editor }) => {
  const progress = q('#progress')
  progress.click()
  return [progress.hasAttribute('data-op-pulse-footer'), editor.value]
}, [false, ''])

await exercise('real dock', ({ w, q }) => {
  const stat = q('[data-composer-stat]')
  const click = shiftKey => stat.dispatchEvent(new w.MouseEvent('click', { shiftKey, bubbles: true, cancelable: true }))
  return [q('[data-op-pulse-footer]') === stat.parentElement, click(false), click(true)]
}, [true, false, true])

for (const action of ['guard', 'pulse']) {
  for (const mode of ['normal', 'foreign', 'hidden', 'ambiguous', 'draft', 'focusDraft', 'switch', 'detach']) {
    const fallback = ['ambiguous', 'draft', 'focusDraft', 'detach'].includes(mode)
    const expected = mode === 'draft' || mode === 'focusDraft' ? 'draft' : fallback || mode === 'switch' ? '' : '/compact'
    await exercise(action + ':' + mode, async ({ editor, extra, guard, pulse, activate, copies }) => {
      const other = ['foreign', 'hidden', 'ambiguous'].includes(mode)
        ? extra(mode === 'foreign' ? 'b' : 'a', mode === 'hidden' ? 'hidden' : null) : null
      if (mode === 'draft') editor.value = 'draft'
      if (mode === 'focusDraft') editor.onfocus = () => { editor.value = 'draft' }
      if (mode === 'switch') editor.onfocus = () => activate('b', false)
      if (mode === 'detach') editor.onfocus = () => editor.remove()
      const button = action === 'guard' ? guard() : pulse()
      button.click()
      await settle()
      return [editor.value, other?.value || '', copies]
    }, [expected, '', fallback ? ['/compact'] : []])
  }
}

await exercise('stale popover', async ({ pulse, editor, activate, copies }) => {
  activate('b')
  pulse().click()
  await settle()
  return [editor.value, copies]
}, ['', []])

for (const mode of ['rich', 'refused', 'foreignCaret', 'disabled']) {
  await exercise('rich:' + mode, async ({ d, editor, guard, copies }) => {
    const rich = d.createElement('div')
    rich.setAttribute('contenteditable', 'true')
    rich.tabIndex = 0
    rich.dataset.composerInput = ''
    editor.replaceWith(rich)
    if (mode === 'disabled') rich.setAttribute('aria-disabled', 'true')
    if (mode === 'refused') rich.focus = () => {}
    if (mode === 'foreignCaret') {
      const focus = rich.focus.bind(rich)
      rich.focus = () => { focus(); d.getSelection().collapse(d.body, 0) }
    }
    const inserted = []
    d.execCommand = (cmd, _, text) => { inserted.push([cmd, text]); return true }
    guard().click()
    await settle()
    return [inserted, copies]
  }, mode === 'rich' ? [[['insertText', '/compact']], []] : [[], ['/compact']])
}

await exercise('pending copy switches session', async ({ guard, activate, editor, clipboard }) => {
  editor.value = 'keep'
  let release
  clipboard.writeText = () => new Promise(resolve => { release = resolve })
  const original = guard()
  original.click()
  activate('b')
  const usable = !!guard() && !guard().disabled
  activate('a')
  release()
  await settle()
  return [usable, !!guard(), editor.value]
}, [true, true, 'keep'])

await exercise('dismissed notice', async ({ guard, q, editor, copies }) => {
  const oldButton = guard()
  q('.op-cg-close').click()
  oldButton.click()
  await settle()
  return [editor.value, copies]
}, ['', []])

await exercise('live metrics', ({ q, d, stats, usage, timeline, tick }) => {
  const cards = [...d.querySelectorAll('.op-pulse-mcard-val')]
  const values = () => cards.map(c => c.textContent)
  assert.equal(cards.length, 3)
  assert.deepEqual(values(), ['10.0tok/s', '250ms', '25.0%'])
  stats.decodeTokens = 40
  tick()
  const speed = values()[0]
  stats.ttftMs = 750
  tick()
  const latency = values()[1]
  usage.uncachedInputTokens = 50
  usage.cacheReadTokens = 50
  tick()
  const cache = values()[2]
  timeline.model = 'Model B'
  tick()
  return [speed, latency, cache, q('.op-pulse-model-text').textContent, cards.every(c => c.isConnected)]
}, ['40.0tok/s', '750ms', '50.0%', 'Model B', true])

await exercise('context detail refresh', ({ q, w, pressure, row, stats, tick }) => {
  stats.steps = 2
  pressure.projectedTokens = 9049
  tick()
  const label = q('.op-pulse-hero-pct')
  assert.equal(label.textContent, '90%')
  pressure.projectedTokens = 9051
  tick()
  const percent = label.textContent
  row.projectionValues.contextBreakdown = { systemTokens: 2000, messageTokens: 6000, toolsTokens: 1051 }
  tick()
  const system = q('.op-pulse-seg.is-s0')
  const spy = new w.MutationObserver(() => {})
  spy.observe(label, { childList: true, attributes: true })
  spy.observe(system, { attributes: true })
  tick()
  const writes = spy.takeRecords().length
  spy.disconnect()
  return [percent, system.style.width, writes]
}, ['91%', '20%', 0])

await exercise('minute boundary', ({ d, stats, tick }) => {
  // Changing steps forces a refresh even on older versions.
  stats.steps = 2
  stats.ttftMs = 119999
  stats.llmMs = 59999
  stats.toolMs = 179750
  tick()
  const latency = d.querySelectorAll('.op-pulse-mcard')[1]
  return [latency.querySelector('.op-pulse-mcard-val').textContent,
    latency.querySelector('.op-pulse-mcard-sub').textContent]
}, ['2m0s', 'LLM 1m0s · Tool 3m0s'])
