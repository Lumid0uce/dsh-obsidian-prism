// Run the built plugin with isolated DOM events and a deterministic clock.
// No OS input, desktop, or live DSH session is involved.
import { createRequire } from 'node:module'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'

const { JSDOM } = createRequire(import.meta.url)('jsdom')
const src = readFileSync(process.argv[2] || new URL('../client.js', import.meta.url), 'utf8')
const observe = process.argv[3] === 'observe'
const lines = count => Array.from({ length: count }, (_, i) => 'line ' + i).join('\n')
const fold = '.op-code-fold-btn'
const sticky = 'op-code-block-banner-sticky'

async function exercise(name, run, expected) {
  const { window: w } = new JSDOM(`<!doctype html><body>
    <main style="overflow-y:auto">
      <p>read here</p><a href="#local"><span>link</span></a><button>control</button>
      <article><header data-code-block-banner>Code</header><pre><code></code></pre></article>
    </main>
  </body>`, { runScripts: 'outside-only', pretendToBeVisual: true, url: 'https://example.invalid/' })
  const d = w.document, q = selector => d.querySelector(selector)
  const main = q('main'), pre = q('pre'), banner = q('header'), article = q('article')
  Object.defineProperties(main, { scrollHeight: { value: 1400 }, clientHeight: { value: 400 } })
  main.scrollTop = 200
  q('code').textContent = lines(55)
  let y = 60, time = 1000, seq = 0, factory
  pre.getBoundingClientRect = () => ({ top: y })
  Object.defineProperty(w.performance, 'now', { value: () => time })
  const timers = new Map(), frames = new Map()
  w.requestAnimationFrame = f => { frames.set(++seq, f); return seq }
  w.cancelAnimationFrame = id => frames.delete(id)
  w.setTimeout = (fn, ms) => { timers.set(++seq, { fn, ms }); return seq }
  w.clearTimeout = id => timers.delete(id)
  const frame = () => {
    time += 16
    for (const [id, fn] of [...frames]) if (frames.delete(id)) fn(time)
  }
  const scan = async () => {
    await Promise.resolve()
    for (const [id, timer] of [...timers]) if (timer.ms === 260 && timers.delete(id)) timer.fn()
    await Promise.resolve()
  }
  const active = () => !!q('#dsh-prism-mid-scroll-reticle')
  const mouse = (type, target = q('p'), button = 1, clientY = 100, pointerType = 'mouse') => {
    const ev = new w.MouseEvent(type, { button, clientY, clientX: 20, bubbles: true, cancelable: true, composed: true })
    Object.defineProperty(ev, 'pointerType', { value: pointerType })
    target.dispatchEvent(ev)
    return ev.defaultPrevented
  }
  const cruise = () => {
    assert.ok(mouse('mousedown'))
    mouse('pointerup')
    assert.ok(active())
  }
  w.localStorage.setItem('dsh.obsidianPrism.v1', JSON.stringify({
    enabled: true, language: 'en', codeFold: true, middleAutoscroll: true, streamFade: false,
    overviewCardMode: 'off', composerDrafts: false, motionLevel: 'off',
  }))
  w.__ModuleLoader__ = { load(def) { factory = def.factory } }
  try {
    w.eval(src)
    factory(() => null).apply({})
    d.dispatchEvent(new w.Event('DOMContentLoaded'))
    await scan()
    assert.ok(banner.querySelector(fold))
    const actual = await run({ w, d, q, main, pre, banner, article, scan, frame, mouse, active, cruise,
      update: patch => w.__dshObsidianPrism.updateConfig(patch), move: top => { y = top } })
    console.log(name, JSON.stringify(actual))
    if (!observe) assert.deepEqual(actual, expected, name)
  } finally {
    w.__dshObsidianPrismOwner?.dispose()
    w.close()
  }
}

for (const mode of ['stop', 'left', 'right', 'link', 'button', 'reserved', 'shadow']) {
  await exercise('middle click: ' + mode, ({ w, d, q, active, mouse, cruise }) => {
    let target = q('p')
    if (mode === 'reserved') {
      w.addEventListener('mousedown', e => e.preventDefault(), { capture: true, once: true })
    } else if (mode === 'shadow') {
      const root = target.attachShadow({ mode: 'open' })
      target = d.createElement('button')
      root.appendChild(target)
    } else {
      cruise()
      if (mode === 'link') target = q('a span')
      if (mode === 'button') target = q('button')
    }
    const consumed = mouse('mousedown', target, mode === 'left' ? 0 : mode === 'right' ? 2 : 1)
    return [active(), consumed]
  }, [false, ['stop', 'reserved'].includes(mode)])
}

await exercise('cruise then hold', ({ q, active, mouse, cruise, frame, main }) => {
  cruise()
  mouse('pointermove', q('p'), -1, 180)
  frame()
  const down = main.scrollTop > 200
  mouse('mousedown')
  mouse('mousedown')
  mouse('pointermove', q('p'), -1, 30)
  frame()
  mouse('pointerup')
  return [down, main.scrollTop < 205, active()]
}, [true, true, false])

for (const mode of ['wheel', 'escape', 'blur', 'disable', 'detached', 'hidden', 'cancel', 'touchMove', 'touchCancel']) {
  await exercise('scroll lifecycle: ' + mode, ({ w, d, q, main, update, active, frame, mouse, cruise }) => {
    cruise()
    if (mode === 'wheel') mouse('wheel')
    if (mode === 'escape') w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape' }))
    if (mode === 'blur') w.dispatchEvent(new w.Event('blur'))
    if (mode === 'disable') update({ middleAutoscroll: false })
    if (mode === 'detached') main.remove()
    if (mode === 'hidden') {
      Object.defineProperty(d, 'hidden', { value: true })
      d.dispatchEvent(new w.Event('visibilitychange'))
    }
    if (mode === 'cancel') mouse('pointercancel')
    if (mode === 'touchCancel') mouse('pointercancel', q('p'), -1, 200, 'touch')
    if (mode === 'touchMove') mouse('pointermove', q('p'), -1, 200, 'touch')
    frame()
    return [active(), main.scrollTop]
  }, [mode.startsWith('touch'), 200])
}

for (const mode of ['disable', 'stream', 'remove', 'dispose', 'language']) {
  await exercise('fold cleanup: ' + mode, async ({ w, q, banner, article, pre, scan, update }) => {
    const old = q(fold)
    if (mode === 'disable') update({ codeFold: false })
    if (mode === 'stream') article.dataset.streaming = 'true'
    if (mode === 'remove') pre.remove()
    if (mode === 'dispose') w.__dshObsidianPrismOwner.dispose()
    if (mode === 'language') update({ language: 'zh-CN' })
    await scan()
    old.click()
    return [banner.classList.contains(sticky), !!q(fold), pre.dataset.dshPrismCollapsed || '', pre.textContent === lines(55)]
  }, mode === 'language' ? [true, true, '0', true] : [false, false, '', true])
}

await exercise('fold cleanup: preserve host controls', async ({ d, q, update, scan }) => {
  update({ codeFold: false })
  q('header').classList.add(sticky)
  const other = d.createElement('button')
  other.className = 'op-code-fold-btn'
  d.body.append(other)
  update({ codeFold: true })
  await scan()
  update({ codeFold: false })
  return [q('header').classList.contains(sticky), other.isConnected]
}, [true, true])

for (const mode of ['shorten', 'grow', 'recount', 'diff', 'newBanner', 'noBanner', 'moved', 'buttonRemoved']) {
  await exercise('live block: ' + mode, async ({ d, q, article, pre, banner, scan }) => {
    let parent = article
    if (mode === 'shorten') q('code').textContent = lines(47)
    if (mode === 'grow') {
      pre.textContent = lines(12)
      await scan()
      pre.textContent = lines(48)
    }
    if (mode === 'recount') pre.replaceChildren(d.createTextNode(lines(66)))
    if (mode === 'diff') article.setAttribute('data-diff-code', '')
    if (mode === 'newBanner') banner.replaceWith(banner.cloneNode(false))
    if (mode === 'noBanner') banner.remove()
    if (mode === 'buttonRemoved') q(fold).remove()
    if (mode === 'moved') {
      parent = d.createElement('article')
      article.after(parent)
      parent.appendChild(pre)
    }
    await scan()
    const btn = parent.querySelector(fold)
    return [d.querySelectorAll(fold).length, btn?.textContent.match(/\d+/)?.[0] || '',
      !!btn?.closest('[data-code-block-banner]'), !pre.querySelector(fold), btn === parent.querySelector(fold)]
  }, ['shorten', 'diff'].includes(mode) ? [0, '', false, true, true]
    : [1, mode === 'grow' ? '48' : mode === 'recount' ? '66' : '55',
      !['noBanner', 'moved'].includes(mode), true, true])
}
