// Synthetic DSH projections, host slot and battery. All events stay inside JSDOM.
import { createRequire } from 'node:module'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const { JSDOM } = createRequire(import.meta.url)('jsdom')
const code = readFileSync(process.argv[2] || new URL('../client.js', import.meta.url), 'utf8')
const check = process.argv[3] || 'both'
const { window: w } = new JSDOM('<body><div data-composer-card><textarea>draft</textarea></div></body>',
  { runScripts: 'outside-only', pretendToBeVisual: true, url: 'https://example.invalid/' })
const doc = w.document
const q = s => doc.querySelector(s)
const battery = Object.assign(new w.EventTarget(), { level: .36, charging: false })
Object.defineProperty(w.navigator, 'getBattery', { value: () => Promise.resolve(battery) })
const change = (level, charging = false) => {
  Object.assign(battery, { level, charging })
  battery.dispatchEvent(new w.Event('levelchange'))
}
let id = 0, playing = false, factory, bridge, sid = 'a'
const timers = new Map(), frames = new Map(), cleanups = [], listeners = new Set()
w.setTimeout = (fn, ms) => { timers.set(++id, fn); return id }
w.clearTimeout = key => timers.delete(key)
w.requestAnimationFrame = fn => { frames.set(++id, fn); return id }
w.cancelAnimationFrame = key => frames.delete(key)
w.HTMLCanvasElement.prototype.getContext = () => new Proxy({}, {get: () => () => {}})
w.URL.createObjectURL = () => 'blob:fixture'
w.URL.revokeObjectURL = () => {}
w.HTMLMediaElement.prototype.play = () => { playing = true; return Promise.resolve() }
w.HTMLMediaElement.prototype.pause = () => { playing = false }
const pressure = { projectedTokens: 8000, contextWindow: 10000 }
const row = { projectionValues: { contextPressure: pressure } }
const byId = { a: row, b: row }
const ctx = {
  slots: { inject: (_, f) => f(), register: (desc, component) => {
    if (desc.id === 'dsh-prism-session-telemetry') bridge = component
  } },
  sidebarRight: { mounted: { getSnapshot: () => sid } },
  sessions: { list: {
    getSnapshot: () => ({ byId }),
    subscribe: f => { listeners.add(f); return () => listeners.delete(f) },
  } },
}
const react = {
  createElement() {}, useRef: current => ({ current }),
  useCallback: fn => fn, useEffect: fn => cleanups.push(fn()),
  useState: init => [typeof init === 'function' ? init() : true, () => {}],
}
w.localStorage.setItem('dsh.obsidianPrism.vialMode.v1', 'bar')
w.localStorage.setItem('dsh.obsidianPrism.v1', JSON.stringify({
  enabled: true, contextGuardThreshold: 75, language:'zh-CN', motionLevel: 'standard',
  mascot: 'crab', batterySaver: true, rippleMode: 'medium', wallpaperMica: false,
  panelShortcut: 'ctrl+alt+shift+p',
}))
w.__ModuleLoader__ = { load(o) { factory = o.factory } }
const dispose = () => {
  for (const f of cleanups.splice(0).reverse()) f?.()
  w.__dshObsidianPrismOwner?.dispose()
}
try {
  w.eval(code)
  factory(() => react).apply(ctx)
  doc.dispatchEvent(new w.Event('DOMContentLoaded'))
  await new Promise(r => setImmediate(r))
  const api = w.__dshObsidianPrism
  const guard = () => q('#dsh-prism-context-guard')
  bridge({ sessionId: 'a' })
  const legend = () => q('.op-pulse-limits')?.textContent || 'none'
  const markers = () => Array.from(doc.querySelectorAll('.op-pulse-thresh'), m => m.style.left || m.title)
  console.log(api.version, 'used 80%, personal 75%:', { banner: !!guard(), markers: markers(), legend: legend() })
  assert.ok(guard())
  if (check !== 'observe') {
    assert.deepEqual(markers(), ['85%', '75%'])
    assert.match(legend(), /75%/)
    assert.match(legend(), /85%/)
    const track = q('.op-pulse-bar-trk')
    const use = tokens => { pressure.projectedTokens = tokens; for (const fn of listeners) fn() }
    guard().querySelector('.op-cg-close').click()
    use(8000)
    assert.equal(guard(), null)
    sid = 'b'; use(8000); assert.ok(guard())
    sid = 'a'; use(6000); use(7500); assert.equal(guard(), null)
    use(5999); use(7500); assert.ok(guard())
    guard().querySelector('.op-cg-close').click()
    api.updateConfig({contextGuardThreshold: 90})
    assert.deepEqual(markers(), ['85%', '90%'])
    assert.equal(guard(), null)
    use(8999); assert.equal(guard(), null)
    use(9000); assert.ok(guard())
    api.updateConfig({ contextGuardThreshold: 85 })
    assert.deepEqual(markers(), ['85%'])
    api.updateConfig({ contextGuard: false })
    assert.equal(guard(), null)
    assert.deepEqual(markers(), ['85%'])
    assert.doesNotMatch(legend(), /提醒.*85%$/)
    api.updateConfig({ contextGuard: true, contextGuardThreshold: 82 })
    assert.deepEqual(markers(), ['85%', '82%'])
    assert.equal(q('.op-pulse-bar-trk'), track)
    assert.equal(q('textarea').value, 'draft')
    console.log('PASS limits change in place, session dismissal/reset, 75/82/85/90/off and draft')
  }
  const pulse = () => doc.dispatchEvent(new w.MouseEvent('pointerdown', { clientX: 125, clientY: 140 }))
  const mascot = () => [...timers.values()].some(f => f.name === 'renderAndPlan')
  const ripple = () => q('#dsh-prism-ripple')?.style.display
  const on = () => doc.documentElement.getAttribute('data-dsh-prism-battery-saver') === '1'
  pulse()
  const normal = [on(), ripple(), mascot()]
  assert.deepEqual(normal, [false, 'block', true])
  w.dispatchEvent(new w.Event('blur'))
  const blurred = mascot()
  w.dispatchEvent(new w.Event('focus'))
  pulse()
  change(.35)
  doc.dispatchEvent(new w.Event('input'))
  const low = [on(), ripple(), mascot()]
  console.log('normal / blurred pet timer / unplugged 35%:', normal, blurred, low)
  assert.equal(on(), true)
  if (check === 'both') {
    assert.deepEqual(low, [true, 'none', false])
    assert.equal(blurred, false)
    w.dispatchEvent(new w.Event('blur'))
    change(.2, true)
    assert.equal(mascot(), false)
    w.dispatchEvent(new w.Event('focus'))
    assert.deepEqual([on(), ripple(), mascot()], normal)
    change(NaN)
    assert.equal(on(), true)
  }
  change(.36)
  api.openStudio()
  const root = q('#dsh-prism-studio-host').shadowRoot
  root.querySelectorAll('.nav-btn')[1].click()
  const input = root.querySelector('input[type=file]')
  Object.defineProperty(input, 'files', {value:[new w.File(['stub'], 'test.webm', {type:'video/webm'})]})
  input.dispatchEvent(new w.Event('change'))
  await new Promise(r => setImmediate(r))
  assert.ok(q('video.op-wp-media'))
  assert.equal(playing, true)
  const configBefore = JSON.stringify(api.getConfig())
  change(.25)
  console.log('video playing at 25%:', playing)
  if (check === 'both') {
    assert.equal(playing, false)
    w.dispatchEvent(new w.Event('blur'))
    change(.25, true)
    assert.equal(playing, false)
    w.dispatchEvent(new w.Event('focus'))
    assert.equal(playing, true)
    change(.1)
    assert.equal(playing, false)
    api.updateConfig({ batterySaver: false })
    assert.equal(playing, true)
    api.updateConfig({ batterySaver: true })
    assert.equal(playing, false)
    assert.equal(JSON.stringify(api.getConfig()), configBefore)
    change(.36)
    assert.equal(playing, true)
    console.log('PASS 35% boundary, blur, replug, opt-out, settings preservation and video')
  }
  dispose()
  change(.1)
  assert.equal(on(), false)
  assert.equal(mascot(), false)
  assert.equal(listeners.size, 0)
} finally { dispose(); w.close() }
