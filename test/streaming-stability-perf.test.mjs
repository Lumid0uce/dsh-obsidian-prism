import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'
import { DEFAULT_CONFIG } from '../src/shared/config-schema.js'
import { createWorkbenchEnhancer } from '../src/client/features/workbench-enhancer.js'
import { createChatFileChipsController } from '../src/client/features/chat-file-chips.js'
import { createCodexFlowController } from '../src/client/features/codex-flow.js'
import { createOverlayScrollbarController } from '../src/client/features/overlay-scrollbar.js'
import { createOverviewCardController } from '../src/client/features/overview-card.js'

const require = createRequire(import.meta.url)
let JSDOM
try { ({ JSDOM } = require('jsdom')) } catch { /* optional dev dependency */ }
const domTest = (name, fn) => test(name, { skip: !JSDOM && 'jsdom not installed' }, fn)

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

function makeStore(patch = {}) {
  const cfg = { ...DEFAULT_CONFIG, ...patch }
  return { get: () => cfg, subscribe: () => () => {} }
}

test('CSS anti-flicker & GPU perf contracts: pure opacity pulse, non-overlapping sticky think header, and heavy-scroll mask suspend', () => {
  const wbCss = fs.readFileSync(path.join(ROOT, 'src/client/styles/workbench.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
  const surfCss = fs.readFileSync(path.join(ROOT, 'src/client/styles/surfaces.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')

  // 1. Live thinking pulse must animate only GPU-composited opacity (zero filter: drop-shadow repaints)
  const pulseBlock = wbCss.match(/@keyframes\s+op-cf-live-icon-pulse\s*\{([\s\S]*?)\}\s*\}/) || wbCss.match(/@keyframes\s+op-cf-live-icon-pulse\s*\{[^@]+?\n\}/)
  assert.ok(pulseBlock, 'op-cf-live-icon-pulse keyframes must exist')
  assert.equal(pulseBlock[0].includes('drop-shadow'), false, 'op-cf-live-icon-pulse must not animate filter: drop-shadow')

  // 2. Inside DSH 0.4.0 [data-step-process-body], expanded think disclosure header stays static (no transparent sticky bleed)
  assert.match(wbCss, /\[data-step-process-body\]\s+\[data-variant="think"\]\[data-expanded\]\s+\[data-open\]\s+\[data-disclosure-header\]\s*\{[^}]*position:\s*static\s*!important/)

  // 3. Live thinking body suppresses entrance fade re-flash
  assert.match(wbCss, /\[data-variant="think"\]\[data-op-cf-think-live="1"\]\s+\[class\*="_thinkBody"\]\s*\{[^}]*animation:\s*none/)

  // 4. Ultra-tall transcript (>10,000px) & Battery Saver suspend non-composited mask-position animation
  assert.match(surfCss, /\[data-conversation-scroll\]\[data-op-scroll-heavy="1"\]/)
  assert.match(surfCss, /mask-image:\s*none;\s*animation:\s*none;/)
})

domTest('workbench-enhancer never flashes [data-variant="think"] or reconciled long paragraphs via CSS.highlights', async () => {
  const dom = new JSDOM(`<!doctype html><body>
    <div id="turn" data-streaming="true">
      <div data-step-process="true">
        <div data-step-process-body="true">
          <div data-variant="think" data-state="running" data-expanded="true">
            <div class="VJlF5q_thinkBody">
              <ol id="think-list"><li>4. Status: initial text</li></ol>
            </div>
          </div>
        </div>
      </div>
      <div id="reply" class="markdown-body"><p id="p-reconciled"></p><p id="p-live"></p></div>
    </div>
  </body>`, { url: 'https://example.invalid/' })

  const prev = {
    document: globalThis.document,
    window: globalThis.window,
    MutationObserver: globalThis.MutationObserver,
    CSS: globalThis.CSS,
    Highlight: globalThis.Highlight,
    Range: globalThis.Range,
  }
  const highlightMap = new Map()
  let setCalls = 0
  const trackedNodes = []

  globalThis.document = dom.window.document
  globalThis.window = dom.window
  Object.defineProperty(dom.window.document, 'hidden', { configurable: true, value: false })
  globalThis.MutationObserver = dom.window.MutationObserver
  globalThis.Range = dom.window.Range
  globalThis.Highlight = class MockHighlight {
    constructor(...ranges) { this.ranges = ranges }
  }
  globalThis.CSS = {
    highlights: {
      set(name, hl) {
        setCalls += 1
        highlightMap.set(name, hl)
        for (const r of hl.ranges || []) trackedNodes.push(r.startContainer)
      },
      delete(name) { highlightMap.delete(name) },
    },
  }

  let ctrl = null
  try {
    ctrl = createWorkbenchEnhancer(makeStore({ enabled: true, streamFade: true, codeFold: false, motionLevel: 'standard' }))

    // 1. Streaming mutations inside `[data-variant="think"]` must produce ZERO CSS.highlights flashes
    const thinkLi = dom.window.document.createElement('li')
    thinkLi.textContent = '5. Service: __public_run include pay_qr boolean'
    dom.window.document.getElementById('think-list').appendChild(thinkLi)
    dom.window.document.querySelector('#think-list li').firstChild.data += ' more reasoning tokens'

    // 2. React replacing a long reconciled paragraph (>48 chars) in reply must NOT re-flash from offset 0
    const longP = dom.window.document.createElement('p')
    longP.textContent = 'This is a long previously rendered paragraph that React reconciled after closing inline code.'
    dom.window.document.getElementById('p-reconciled').appendChild(longP)

    await new Promise((r) => setTimeout(r, 90))
    assert.equal(setCalls, 0, 'Thinking mutations and >48-char reconciled paragraphs must not flash CSS.highlights')

    // 3. Genuine short fresh reply token (<=48 chars) still feathers smoothly
    const freshSpan = dom.window.document.createElement('span')
    freshSpan.textContent = 'fresh token'
    dom.window.document.getElementById('p-live').appendChild(freshSpan)
    await new Promise((r) => setTimeout(r, 90))
    assert.ok(setCalls > 0, 'Genuine incremental assistant reply tokens should still feather')
    assert.ok(trackedNodes.every((n) => !n.parentElement?.closest?.('[data-variant="think"]')), 'Zero thinking text nodes may enter CSS.highlights')
  } finally {
    try { ctrl?.dispose() } catch { /* ignore */ }
    for (const [k, v] of Object.entries(prev)) {
      if (v === undefined) delete globalThis[k]
      else globalThis[k] = v
    }
    dom.window.close()
  }
})

domTest('chat-file-chips skips live streaming thinking blocks and decorates cleanly once settled', async () => {
  const dom = new JSDOM(`<!doctype html><body>
    <article data-chat-turn="1">
      <div id="live-think" data-variant="think" data-state="running" data-expanded="true">
        <div class="VJlF5q_thinkBody markdown-body">
          <p>Check <code id="live-code">config.yaml</code> while thinking</p>
        </div>
      </div>
      <div class="markdown-body">
        <p>Settled <code id="settled-code">src/client/main.js</code></p>
      </div>
    </article>
  </body>`, { url: 'https://example.invalid/' })

  const prevMO = globalThis.MutationObserver
  globalThis.MutationObserver = dom.window.MutationObserver
  let ctrl = null
  try {
    ctrl = createChatFileChipsController(makeStore({ enabled: true, chatFileChips: true }), {
      document: dom.window.document,
      window: dom.window,
    })

    const liveCode = dom.window.document.getElementById('live-code')
    const settledCode = dom.window.document.getElementById('settled-code')
    assert.equal(liveCode.hasAttribute('data-op-file-chip'), false, 'Live running thinking inline code must not mutate mid-stream')
    assert.equal(settledCode.getAttribute('data-op-file-chip'), 'code', 'Settled markdown filename must still decorate')

    // Once thinking finishes (`data-state="ok"`), debounced dirty-subtree scan decorates it cleanly
    dom.window.document.getElementById('live-think').setAttribute('data-state', 'ok')
    await new Promise((r) => setTimeout(r, 280))
    assert.equal(liveCode.getAttribute('data-op-file-chip'), 'code', 'Settled thinking inline code decorates after completion')
  } finally {
    try { ctrl?.dispose() } catch { /* ignore */ }
    globalThis.MutationObserver = prevMO
    dom.window.close()
  }
})

domTest('codex-flow skips streaming prose mutations inside _thinkBody and overlay-scrollbar marks ultra-tall transcripts heavy', async () => {
  const dom = new JSDOM(`<!doctype html><body>
    <div id="scroller" data-conversation-content data-content-phase="active" data-conversation-scroll>
      <div data-chat-turn="1">
        <div data-variant="think" data-state="running" data-expanded="true">
          <div data-disclosure-header="true"><div data-disclosure-row="true" aria-expanded="true">思考</div></div>
          <div class="VJlF5q_thinkBody"><p id="tb">stream</p></div>
        </div>
      </div>
    </div>
  </body>`, { url: 'https://example.invalid/' })

  const prev = {
    document: globalThis.document,
    window: globalThis.window,
    MutationObserver: globalThis.MutationObserver,
    requestAnimationFrame: globalThis.requestAnimationFrame,
    cancelAnimationFrame: globalThis.cancelAnimationFrame,
  }
  globalThis.document = dom.window.document
  globalThis.window = dom.window
  globalThis.MutationObserver = dom.window.MutationObserver
  globalThis.requestAnimationFrame = (cb) => { cb(Date.now()); return 0 }
  globalThis.cancelAnimationFrame = () => {}

  let cfCtrl = null
  let oscCtrl = null
  let ovCtrl = null
  try {
    const scroller = dom.window.document.getElementById('scroller')
    let mockScrollHeight = 14000
    Object.defineProperty(scroller, 'scrollHeight', { configurable: true, get: () => mockScrollHeight })
    Object.defineProperty(scroller, 'clientHeight', { configurable: true, get: () => 800 })
    scroller.getBoundingClientRect = () => ({ left: 260, top: 48, right: 1280, bottom: 848, width: 1020, height: 800 })
    Object.defineProperty(dom.window, 'innerWidth', { configurable: true, value: 1280 })
    Object.defineProperty(dom.window, 'innerHeight', { configurable: true, value: 900 })
    Object.defineProperty(dom.window.document, 'hidden', { configurable: true, value: false })

    oscCtrl = createOverlayScrollbarController(makeStore({ enabled: true, overlayScrollbar: true }))
    assert.equal(scroller.getAttribute('data-op-scroll-heavy'), '1', 'Scrollport >=10,000px must stamp data-op-scroll-heavy="1"')

    mockScrollHeight = 4000
    dom.window.dispatchEvent(new dom.window.Event('resize'))
    assert.equal(scroller.hasAttribute('data-op-scroll-heavy'), false, 'Scrollport <=8,000px must restore scroll-edge mask')

    mockScrollHeight = 15000
    dom.window.dispatchEvent(new dom.window.Event('resize'))
    assert.equal(scroller.getAttribute('data-op-scroll-heavy'), '1')
    oscCtrl.dispose()
    oscCtrl = null
    assert.equal(scroller.hasAttribute('data-op-scroll-heavy'), false, 'Dispose must remove data-op-scroll-heavy cleanly')

    // CodexFlow ignores prose-only streaming mutations inside _thinkBody
    cfCtrl = createCodexFlowController(makeStore({ enabled: true, codexFlow: true, thinkingFlowStyle: 'antigravity' }), {
      document: dom.window.document,
    })
    cfCtrl.scan()
    let qsaCount = 0
    const origQsa = dom.window.document.querySelectorAll.bind(dom.window.document)
    dom.window.document.querySelectorAll = (...args) => { qsaCount += 1; return origQsa(...args) }
    try {
      const tb = dom.window.document.getElementById('tb')
      for (let i = 0; i < 20; i += 1) {
        const s = dom.window.document.createElement('span')
        s.textContent = `tok-${i} `
        tb.appendChild(s)
      }
      await new Promise((r) => setTimeout(r, 220))
      assert.equal(qsaCount, 0, 'Prose-only streaming updates inside _thinkBody must trigger 0 document.querySelectorAll rescans in codex-flow')
    } finally {
      dom.window.document.querySelectorAll = origQsa
    }

    // OverviewCard throttles bursty sessions.list streaming notifications
    const sessSubs = new Set()
    let listReads = 0
    ovCtrl = createOverviewCardController(makeStore({ enabled: true, overviewCardMode: 'auto' }), {
      get(name) {
        if (name === 'sessions') {
          return {
            list: {
              getSnapshot: () => { listReads += 1; return { byId: { s1: { id: 's1', running: true } } } },
              subscribe: (fn) => { sessSubs.add(fn); return () => sessSubs.delete(fn) },
            },
          }
        }
        return undefined
      },
    })
    const baselineReads = listReads
    for (let i = 0; i < 30; i += 1) {
      for (const fn of sessSubs) fn()
    }
    assert.ok(listReads - baselineReads <= 2, `Expected throttled overview reads <= 2 for 30 burst notifications, got ${listReads - baselineReads}`)
  } finally {
    try { ovCtrl?.dispose() } catch { /* ignore */ }
    try { cfCtrl?.dispose() } catch { /* ignore */ }
    try { oscCtrl?.dispose() } catch { /* ignore */ }
    for (const [k, v] of Object.entries(prev)) {
      if (v === undefined) delete globalThis[k]
      else globalThis[k] = v
    }
    dom.window.close()
  }
})
