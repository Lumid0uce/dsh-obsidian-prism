import test from 'node:test'
import assert from 'node:assert/strict'
import { EventEmitter } from 'node:events'
import crypto from 'node:crypto'
import fs from 'node:fs'
import http from 'node:http'
import os from 'node:os'
import path from 'node:path'
import { JSDOM } from 'jsdom'

import { PE_ROUTE_PREFIX, createPromptEnhancerApiHandler, peValidateCustomEndpointUrl } from '../src/host/prompt-enhancer.js'
import { createWeSceneRunner, connectLoopbackWebSocket, SCENE_RUNNER_STATES } from '../src/host/we-scene-runner.js'
import { analyzePluginConflicts } from '../src/client/features/conflict-guard.js'
import { collectSideStageLines, formatSideStageText } from '../src/client/features/side-stage.js'
import { parseChipFileTarget, cfcClassifyChipPathSecurity } from '../src/client/features/chat-file-chips.js'
import { createStrictInputFocusGuard } from '../src/client/features/strict-input-focus.js'
import { createHostHotReloadBridge } from '../src/client/hot-reload.js'
import { createWallpaperLiveScenePlayer } from '../src/client/features/wallpaper-live-scene.js'
import { createWallpaperController } from '../src/client/features/wallpaper.js'
import { createWeZonePanel } from '../src/client/features/wallpaper-we-ui.js'
import { createCodexFlowController } from '../src/client/features/codex-flow.js'
import { createHeaderBarController } from '../src/client/features/header-bar.js'
import { createOverviewCardController } from '../src/client/features/overview-card.js'
import { mountPhysicalWaterVial } from '../src/client/features/vial-core.js'
import { createTodoInlineController } from '../src/client/features/todo-inline.js'
import { createConvReorderController } from '../src/client/features/conv-reorder.js'
import { createPrismRimController } from '../src/client/features/prism-rim.js'
import { DEFAULT_CONFIG } from '../src/shared/config-schema.js'

function makeStore(initial = {}) {
  let state = { ...DEFAULT_CONFIG, ...initial }
  const subs = new Set()
  return {
    get: () => state,
    update(patch) {
      state = { ...state, ...patch }
      for (const fn of subs) fn(state)
    },
    subscribe(fn) {
      subs.add(fn)
      return () => subs.delete(fn)
    },
  }
}

test('host prompt-enhancer aborts upstream LLM stream when res closes before writableEnded', async (t) => {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'prism-pe-close-'))
  let aborted = false
  let releaseStream
  const started = new Promise((r) => { releaseStream = r })
  const llm = {
    listProviders: () => [{ id: 'p' }],
    listModels: () => [{ id: 'p-flash' }],
    async *stream({ signal }) {
      releaseStream()
      await new Promise((resolve) => {
        signal.addEventListener('abort', () => { aborted = true; resolve() }, { once: true })
        setTimeout(resolve, 2000)
      })
    },
  }
  const api = createPromptEnhancerApiHandler({
    dataDir,
    getLlm: () => llm,
    createUserMessage: (text) => text,
  })
  t.after(() => {
    api.dispose()
    fs.rmSync(dataDir, { recursive: true, force: true })
  })

  const req = new EventEmitter()
  req.method = 'POST'
  req.url = `${PE_ROUTE_PREFIX}/enhance`
  req.headers = { accept: 'text/event-stream' }
  req.body = { prompt: 'hello world', stream: true }

  const res = new EventEmitter()
  res.writableEnded = false
  res.setHeader = () => {}
  res.write = () => {}
  res.end = () => { res.writableEnded = true }

  const done = api.handler(req, res)
  await started
  // Simulate Node 20+ where `req` already closed after body read, and client disconnects on `res`
  res.emit('close')
  await done
  assert.equal(aborted, true)
})

test('host we-scene-runner target_closed cleans up listeners, switchWaiters, and resets state to IDLE', async () => {
  const child = new EventEmitter()
  child.stdout = new EventEmitter()
  child.stderr = new EventEmitter()
  child.stdin = { destroyed: false, write() {}, end() {} }
  let killed = false
  child.kill = () => { killed = true }

  const runner = createWeSceneRunner({
    platform: 'win32',
    dlcDir: 'C:\\fake\\dlc',
    allowCustomWeExeName: true,
    inspectDlcImpl: () => ({ installed: true, valid: true, dir: 'C:\\fake\\dlc', bridgeExePath: 'C:\\fake\\dlc\\bin\\obsidian-prism-wgc-bridge.exe' }),
    execFileImpl: (_f, _a, _o, cb) => cb(null, '', ''),
    spawnImpl: () => {
      queueMicrotask(() => {
        child.stdout.emit('data', JSON.stringify({ event: 'listening' }) + '\n')
        child.stdout.emit('data', JSON.stringify({ event: 'ready', port: 45123, fps: 30, capabilities: ['switch_ack'] }) + '\n')
      })
      return child
    },
    wsConnectImpl: async () => ({ sendJson: () => true, closeAsync: async () => {}, close() {} }),
  })

  const startRes = await runner.start({
    workshopId: '12345',
    projectJsonPath: 'C:\\workshop\\12345\\project.json',
    weExePath: 'C:\\we\\wallpaper64.exe',
  })
  assert.equal(startRes.ok, true)
  assert.equal(runner.getState().state, SCENE_RUNNER_STATES.ACTIVE_STREAMING)

  child.stdout.emit('data', JSON.stringify({ event: 'target_closed' }) + '\n')
  assert.equal(runner.getState().state, SCENE_RUNNER_STATES.IDLE)
  assert.equal(runner.getActiveScene(), null)
  assert.equal(killed, true)
  assert.equal(child.stdout.listenerCount('data'), 0)
  await runner.dispose()
})

test('conflict-guard detects dsh-client-ui-aqua as external glass theme instead of ignoring as official core', () => {
  const report = analyzePluginConflicts(
    { styles: [{ id: 'dsh-client-ui-aqua', pluginCss: 'dsh-client-ui-aqua', text: '' }] },
    { enabled: true, conflictMode: 'smart', palette: 'obsidian' },
  )
  assert.equal(report.hasExternalTheme, true)
  assert.equal(report.hasExternalGlass, true)
  assert.ok(report.entries.some((e) => e.id === 'dsh-client-ui-aqua'))
})

test('side-stage collectSideStageLines reads .op-inline-diff-code without duplicating gutter numbers/signs', () => {
  const dom = new JSDOM(`<!doctype html><div class="op-inline-diff-line" data-kind="add"><span class="op-inline-diff-gutter">  12 + </span><span class="op-inline-diff-code">const x = 1;</span></div>`)
  const row = dom.window.document.querySelector('.op-inline-diff-line')
  const lines = collectSideStageLines([row])
  assert.deepEqual(lines, [{ kind: 'add', text: 'const x = 1;' }])
  assert.equal(formatSideStageText(lines), '+const x = 1;')
  dom.window.close()
})

test('chat-file-chips preserves remote file://host/share as UNC so security gate blocks it', () => {
  const parsed = parseChipFileTarget('file://attacker.com/share/secret.txt')
  assert.equal(parsed.path, '//attacker.com/share/secret.txt')
  assert.ok(cfcClassifyChipPathSecurity(parsed.path))
})

test('strict-input-focus preserves focus authorization across focusin on selection-action buttons', () => {
  const dom = new JSDOM(`<!doctype html>
    <div data-composer-card>
      <div contenteditable="true" id="ed">draft</div>
      <button type="button" data-testid="prism-prompt-enhancer-btn" id="peBtn">Enhance</button>
    </div>`)
  const { window } = dom
  const { document } = window
  const ed = document.getElementById('ed')
  const peBtn = document.getElementById('peBtn')
  const store = makeStore({ enabled: true, strictInputFocus: true })
  const ctrl = createStrictInputFocusGuard({ win: window, doc: document, store })
  try {
    ctrl.setEnabled(true)
    // Simulate real browser click sequence: pointerdown -> focusin(button) -> click -> editor.focus()
    peBtn.dispatchEvent(new window.Event('pointerdown', { bubbles: true }))
    peBtn.dispatchEvent(new window.FocusEvent('focusin', { bubbles: true }))
    ed.focus()
    assert.equal(document.activeElement, ed)
  } finally {
    ctrl.destroy()
    dom.window.close()
  }
})

test('wallpaper Admire Mode does not exit on the same click event turn that enters it', async () => {
  const dom = new JSDOM('<!doctype html><body><button id="admireBtn" type="button">Admire</button></body>')
  dom.window.HTMLCanvasElement.prototype.getContext = () => null
  const prev = { window: globalThis.window, document: globalThis.document }
  globalThis.window = dom.window
  globalThis.document = dom.window.document
  const store = makeStore({ enabled: true, wallpaperEnabled: true, wallpaperBuiltin: 'obsidian-caustics' })
  const ctrl = createWallpaperController(store)
  try {
    const btn = dom.window.document.getElementById('admireBtn')
    btn.addEventListener('click', () => ctrl.toggleAdmire())
    btn.click()
    assert.equal(ctrl.isAdmiring(), true)
    await new Promise((r) => setTimeout(r, 15))
    dom.window.document.body.click()
    assert.equal(ctrl.isAdmiring(), false)
  } finally {
    ctrl.dispose()
    Object.assign(globalThis, prev)
    dom.window.close()
  }
})

test('hot-reload respects dispose() during in-flight request and upgrades refresh flag on concurrent calls', async () => {
  let resolveFetch
  let reloads = 0
  const bridge = createHostHotReloadBridge({
    fetchImpl: () => new Promise((r) => { resolveFetch = r }),
    locationLike: { reload() { reloads += 1 } },
  })
  const p1 = bridge.reloadHost({ refresh: false })
  const p2 = bridge.reloadHost({ refresh: true })
  assert.equal(p1, p2)
  resolveFetch({ ok: true, status: 200, headers: new Map([['content-type', 'application/json']]), json: async () => ({ status: 'done', pending: [] }) })
  const r = await p1
  assert.equal(r.reloaded, true)
  assert.equal(reloads, 1)

  let resolveFetch2
  const bridge2 = createHostHotReloadBridge({
    fetchImpl: () => new Promise((r) => { resolveFetch2 = r }),
    locationLike: { reload() { reloads += 1 } },
  })
  const p3 = bridge2.reloadHost({ refresh: true })
  bridge2.dispose()
  resolveFetch2({ ok: true, status: 200, headers: new Map([['content-type', 'application/json']]), json: async () => ({ status: 'done', pending: [] }) })
  const r3 = await p3
  assert.equal(r3.reloaded, false)
  assert.equal(reloads, 1)
})

test('wallpaper-live-scene resume() while already running does not drop delta frames', () => {
  const decoded = []
  let sock = null
  const FakeWS = class {
    constructor() { this.readyState = 1; sock = this }
    send() {}
    close() { this.readyState = 3 }
  }
  const FakeDecoder = class {
    constructor(init) { this._init = init; this.state = 'unconfigured'; this.decodeQueueSize = 0 }
    configure() { this.state = 'configured' }
    decode(chunk) { decoded.push(chunk.type) }
    close() { this.state = 'closed' }
  }
  const FakeChunk = class { constructor(opts) { Object.assign(this, opts) } }
  const dom = new JSDOM('<!doctype html><div id="stage"></div>')
  Object.defineProperty(dom.window.document, 'hidden', { value: false, configurable: true })
  Object.defineProperty(dom.window.document, 'visibilityState', { value: 'visible', configurable: true })
  dom.window.document.hasFocus = () => true
  dom.window.HTMLCanvasElement.prototype.getContext = () => ({ drawImage() {}, clearRect() {} })
  const prev = { WebSocket: globalThis.WebSocket, VideoDecoder: globalThis.VideoDecoder, EncodedVideoChunk: globalThis.EncodedVideoChunk }
  globalThis.WebSocket = FakeWS
  globalThis.VideoDecoder = FakeDecoder
  globalThis.EncodedVideoChunk = FakeChunk
  try {
    const player = createWallpaperLiveScenePlayer({
      document: dom.window.document,
      window: dom.window,
      container: dom.window.document.getElementById('stage'),
      WebSocketImpl: FakeWS,
      VideoDecoderImpl: FakeDecoder,
      EncodedVideoChunkImpl: FakeChunk,
    })
    const ok = player.start({ workshopId: '12345', port: 45123, streamToken: 'a'.repeat(48), width: 320, height: 180, fps: 30 })
    assert.equal(ok, true)
    sock.onopen?.()
    const makeFrame = (isKey, tsMs) => {
      const buf = new ArrayBuffer(14)
      const dv = new DataView(buf)
      dv.setUint8(0, 0x01)
      dv.setUint8(1, isKey ? 0x01 : 0x00)
      dv.setUint16(2, 320, true)
      dv.setUint16(4, 180, true)
      dv.setUint32(6, tsMs, true)
      new Uint8Array(buf, 10).set([0, 0, 0, 1])
      return buf
    }
    sock.onmessage({ data: makeFrame(true, 1000) })
    // Calling resume() while already playing (e.g. during slider drag) must not reset waitingForKey
    player.resume()
    sock.onmessage({ data: makeFrame(false, 2000) })
    assert.deepEqual(decoded, ['key', 'delta'])
    player.dispose()
  } finally {
    Object.assign(globalThis, prev)
    dom.window.close()
  }
})

test('conv-reorder ignores DSH 0.4.0 workspace:*, overflow:*, and empty rows', () => {
  const dom = new JSDOM(`<!doctype html>
    <div data-sidebar-list-area>
      <div id="grp">
        <div data-row-key="workspace:w1">Workspace</div>
        <div data-row-key="conv-a">Chat A</div>
        <div data-row-key="conv-b">Chat B</div>
        <div data-row-key="overflow:w1">Show more</div>
        <div data-row-key="empty">Empty</div>
      </div>
    </div>`)
  const store = makeStore({ enabled: true, convReorder: true })
  const ctrl = createConvReorderController(store, { window: dom.window, document: dom.window.document })
  try {
    const groups = ctrl.applyNow()
    assert.equal(groups.length, 1)
    assert.deepEqual(groups[0].items.map((x) => x.cid), ['conv-a', 'conv-b'])
  } finally {
    ctrl.dispose()
    dom.window.close()
  }
})

test('prism-rim reverts data-dsh-prism-camp to prism when switching to unknown model', () => {
  const dom = new JSDOM(`<!doctype html><body><div data-composer-card><div data-slot="conversation.input.model"><button aria-haspopup="menu" id="mbtn">Claude Sonnet</button></div></div></body>`)
  const prev = { window: globalThis.window, document: globalThis.document, MutationObserver: globalThis.MutationObserver }
  globalThis.window = dom.window
  globalThis.document = dom.window.document
  globalThis.MutationObserver = dom.window.MutationObserver
  const store = makeStore({ enabled: true, prismRim: true, prismRimTone: 'camp' })
  const ctrl = createPrismRimController(store)
  try {
    assert.equal(dom.window.document.documentElement.getAttribute('data-dsh-prism-camp'), 'claude')
    dom.window.document.getElementById('mbtn').textContent = 'Custom Local Model'
    // Trigger store update to force immediate syncModelCamp()
    store.update({ prismRimIntensity: 'vivid' })
    assert.equal(dom.window.document.documentElement.getAttribute('data-dsh-prism-camp'), 'prism')
  } finally {
    ctrl.dispose()
    Object.assign(globalThis, prev)
    dom.window.close()
  }
})

test('todo-inline handles Cordis 4.3 proxy throw on ctx.slots and disposes ForkScope cleanly', () => {
  const dom = new JSDOM('<!doctype html><body></body>')
  let forkDisposed = false
  let slotDisposed = false
  const fakeReact = { useEffect() {} }
  const ctx = {
    get slots() { throw new Error('cannot get property "slots" without inject') },
    inject(deps, cb) {
      assert.deepEqual(deps, ['slots'])
      cb({
        slots: {
          inject: (_name, fn) => { fn(); return { dispose() { slotDisposed = true } } },
          register: () => () => {},
        },
      })
      return { dispose() { forkDisposed = true } }
    },
  }
  const store = makeStore({ enabled: true, todoDisplayMode: 'antigravity' })
  const ctrl = createTodoInlineController(store, ctx, fakeReact, { document: dom.window.document, window: dom.window })
  assert.equal(ctrl.getDebugState().bridgeRegistered, true)
  ctrl.dispose()
  assert.equal(forkDisposed, true)
  assert.equal(slotDisposed, true)
  dom.window.close()
})

test('mascot-bond-i18n contains zero U+FFFD replacement characters', () => {
  const src = fs.readFileSync(new URL('../src/client/features/mascot-bond-i18n.js', import.meta.url), 'utf8')
  assert.equal(src.includes('\uFFFD'), false)
})

test('prompt-enhancer SSRF validator blocks IPv4-mapped IPv6 hex pairs, fe80::/10, and 127.0.0.2', () => {
  for (const blocked of [
    'https://[::ffff:169.254.169.254]/latest',
    'https://[::ffff:10.0.0.1]/v1',
    'https://[::ffff:192.168.1.1]/v1',
    'https://[::ffff:127.0.0.1]/v1',
    'https://[fe90::1]/v1',
    'https://[febf::1]/v1',
    'https://127.0.0.2/v1',
  ]) {
    const res = peValidateCustomEndpointUrl(blocked)
    assert.equal(res.ok, false, `expected ${blocked} to be blocked`)
    assert.equal(res.code, 'ssrf_blocked', `expected ssrf_blocked for ${blocked}`)
  }
  assert.equal(peValidateCustomEndpointUrl('http://127.0.0.1:11434/v1').ok, true)
  assert.equal(peValidateCustomEndpointUrl('https://api.openai.com/v1').ok, true)
})

test('we-scene-runner stop() cancels in-flight waitBridgeReady() without waiting for readyTimeoutMs', async () => {
  const child = new EventEmitter()
  child.stdout = new EventEmitter()
  child.stderr = new EventEmitter()
  child.stdin = { destroyed: false, write() {}, end() {} }
  child.kill = () => { queueMicrotask(() => child.emit('exit', 0)) }

  const runner = createWeSceneRunner({
    platform: 'win32',
    dlcDir: 'C:\\fake\\dlc',
    allowCustomWeExeName: true,
    readyTimeoutMs: 15000,
    inspectDlcImpl: () => ({ installed: true, valid: true, dir: 'C:\\fake\\dlc', bridgeExePath: 'C:\\fake\\dlc\\bin\\obsidian-prism-wgc-bridge.exe' }),
    execFileImpl: (_f, _a, _o, cb) => cb(null, '', ''),
    spawnImpl: () => child,
  })

  const t0 = Date.now()
  const startPromise = runner.start({
    workshopId: '12345',
    projectJsonPath: 'C:\\workshop\\12345\\project.json',
    weExePath: 'C:\\we\\wallpaper64.exe',
  })
  await new Promise((r) => setTimeout(r, 30))
  const stopRes = await runner.stop()
  const startRes = await startPromise
  const elapsed = Date.now() - t0

  assert.equal(stopRes.ok, true)
  assert.equal(startRes.ok, false)
  assert.equal(startRes.code, 'scene_start_cancelled')
  assert.ok(elapsed < 3000, `stop() should cancel quickly, took ${elapsed}ms`)
  await runner.dispose()
})

test('connectLoopbackWebSocket fires handlers.onClose when remote sends a Close frame (0x8)', async () => {
  const server = http.createServer()
  server.on('upgrade', (req, sock) => {
    const key = req.headers['sec-websocket-key']
    const accept = crypto.createHash('sha1').update(`${key}258EAFA5-E914-47DA-95CA-C5AB0DC85B11`).digest('base64')
    sock.write(
      'HTTP/1.1 101 Switching Protocols\r\n'
      + 'Upgrade: websocket\r\n'
      + 'Connection: Upgrade\r\n'
      + `Sec-WebSocket-Accept: ${accept}\r\n\r\n`,
    )
    setTimeout(() => {
      // Unmasked server-to-client Close frame (FIN=1, opcode=0x8, len=2, code=1000)
      sock.end(Buffer.from([0x88, 0x02, 0x03, 0xe8]))
    }, 20)
  })
  await new Promise((r) => server.listen(0, '127.0.0.1', r))
  const { port } = server.address()
  try {
    let closed = false
    let onCloseResolve
    const closePromise = new Promise((r) => { onCloseResolve = r })
    await connectLoopbackWebSocket(`ws://127.0.0.1:${port}/control`, {
      onClose() { closed = true; onCloseResolve() },
    })
    await Promise.race([
      closePromise,
      new Promise((_, rej) => setTimeout(() => rej(new Error('onClose did not fire')), 1000)),
    ])
    assert.equal(closed, true)
  } finally {
    server.close()
  }
})

test('we-scene-runner rejects concurrent bake() calls with bake_in_progress', async (t) => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'prism-bake-race-'))
  t.after(() => fs.rmSync(tmpDir, { recursive: true, force: true }))
  const child = new EventEmitter()
  child.stdout = new EventEmitter()
  child.stderr = new EventEmitter()
  child.stdin = { destroyed: false, write() {}, end() {} }
  child.kill = () => { queueMicrotask(() => child.emit('exit', 0)) }

  let releaseBakeWs
  const runner = createWeSceneRunner({
    platform: 'win32',
    dlcDir: 'C:\\fake\\dlc',
    bakedDir: path.join(tmpDir, 'baked'),
    allowCustomWeExeName: true,
    inspectDlcImpl: () => ({ installed: true, valid: true, dir: 'C:\\fake\\dlc', bridgeExePath: 'C:\\fake\\dlc\\bin\\obsidian-prism-wgc-bridge.exe' }),
    execFileImpl: (_f, _a, _o, cb) => cb(null, '', ''),
    spawnImpl: () => {
      queueMicrotask(() => {
        child.stdout.emit('data', JSON.stringify({ event: 'listening' }) + '\n')
        child.stdout.emit('data', JSON.stringify({ event: 'ready', port: 45124, fps: 30, capabilities: ['switch_ack'] }) + '\n')
      })
      return child
    },
    wsConnectImpl: async (_url, handlers) => {
      if (handlers?.onJson) {
        return {
          sendJson: () => { releaseBakeWs = handlers.onClose; return true },
          close() {},
        }
      }
      return { sendJson: () => true, closeAsync: async () => {}, close() {} }
    },
  })

  const b1 = runner.bake({
    workshopId: '12345',
    projectJsonPath: 'C:\\workshop\\12345\\project.json',
    weExePath: 'C:\\we\\wallpaper64.exe',
  })
  await new Promise((r) => setTimeout(r, 30))
  const b2 = await runner.bake({
    workshopId: '12345',
    projectJsonPath: 'C:\\workshop\\12345\\project.json',
    weExePath: 'C:\\we\\wallpaper64.exe',
  })
  assert.equal(b2.ok, false)
  assert.equal(b2.code, 'bake_in_progress')
  releaseBakeWs?.()
  await b1
  await runner.dispose()
})

test('wallpaper-we-ui binds dsh-prism-we-state-change cleanly and updates header without ReferenceError', () => {
  const dom = new JSDOM('<!doctype html><body><div id="host"></div></body>')
  const { window } = dom
  const panel = createWeZonePanel({
    doc: window.document,
    win: window,
    fetchImpl: async () => ({ ok: true, json: async () => ({ ok: true, dlc: {} }) }),
    wallpaper: { getWeActiveState: () => null },
  })
  try {
    window.document.getElementById('host').appendChild(panel.el)
    // Dispatching external WE state change must not throw ReferenceError for win or renderHeader
    window.dispatchEvent(new window.CustomEvent('dsh-prism-we-state-change', {
      detail: {
        kind: 'live-scene',
        workshopId: '777888',
        activeScene: { workshopId: '777888', title: 'Test Scene' },
      },
    }))
    const liveBadge = panel.el.querySelector('[data-state="live"]')
    assert.ok(liveBadge, 'expected WE Zone header badge to transition to data-state="live"')
  } finally {
    panel.dispose()
    dom.window.close()
  }
})

test('codex-flow syncRowThumbnails keeps [data-tool] thumbnail stable across repeated scans', () => {
  const dom = new JSDOM(`<!doctype html><body>
    <div data-chat-turn="1">
      <div data-tool="view_image">
        <div data-disclosure-header>Tool</div>
        <img src="https://example.com/a.png" width="120" height="120" alt="shot" />
      </div>
    </div>
  </body>`)
  const store = makeStore({ enabled: true, codexFlowStyle: 'antigravity', codexFlowCompact: true })
  const ctrl = createCodexFlowController(store, { document: dom.window.document })
  try {
    ctrl.scan()
    const firstThumb = dom.window.document.querySelector('[data-op-cf-row-thumb="1"]')
    assert.ok(firstThumb, 'expected thumbnail to be mounted')
    ctrl.scan()
    const secondThumb = dom.window.document.querySelector('[data-op-cf-row-thumb="1"]')
    assert.equal(secondThumb, firstThumb, 'thumbnail node must be reused, not destroyed and recreated')
  } finally {
    ctrl.dispose()
    dom.window.close()
  }
})

test('header-bar and overview-card handle Cordis 4.3 proxy throw on ctx.slots and fall back to ctx.inject', () => {
  const dom = new JSDOM('<!doctype html><body></body>')
  const prev = { window: globalThis.window, document: globalThis.document, MutationObserver: globalThis.MutationObserver }
  globalThis.window = dom.window
  globalThis.document = dom.window.document
  globalThis.MutationObserver = dom.window.MutationObserver
  const injected = []
  const fakeReact = {
    createElement: () => null,
    useState: (init) => [typeof init === 'function' ? init() : init, () => {}],
    useEffect: () => {},
  }
  const makeThrowingCtx = () => ({
    get: () => undefined,
    get slots() { throw new Error('cannot get property "slots" without inject') },
    get sidebarRightTabs() { throw new Error('cannot get property "sidebarRightTabs" without inject') },
    inject(deps, cb) {
      injected.push(deps.slice())
      const scope = {
        slots: { register: () => () => {}, inject: () => () => {} },
        sidebarRightTabs: { register: () => () => {} },
      }
      cb(scope)
      return { dispose() {} }
    },
  })
  const store = makeStore({ enabled: true, overviewCard: true })
  let hb = null
  let ov = null
  try {
    hb = createHeaderBarController(store, makeThrowingCtx(), { React: fakeReact, studio: { toggle() {} } })
    ov = createOverviewCardController(store, makeThrowingCtx(), { React: fakeReact, studio: { open() {} } })
    assert.ok(injected.some((d) => d.includes('slots')), 'header/overview should fall back to ctx.inject(["slots"])')
    assert.ok(injected.some((d) => d.includes('sidebarRightTabs')), 'overview should fall back to ctx.inject(["slots", "sidebarRightTabs"])')
  } finally {
    hb?.dispose()
    ov?.dispose()
    Object.assign(globalThis, prev)
    dom.window.close()
  }
})

test('CSS contracts: tokens.css uses ultra motion tier and wallpaper-optics.css has no ::after inside :is()', () => {
  const tokensCss = fs.readFileSync(new URL('../src/client/styles/tokens.css', import.meta.url), 'utf8')
  assert.match(tokensCss, /\[data-dsh-prism-motion="ultra"\]/)
  assert.doesNotMatch(tokensCss, /\[data-dsh-prism-motion="expressive"\]/)

  const wpOpticsCss = fs.readFileSync(new URL('../src/client/styles/wallpaper-optics.css', import.meta.url), 'utf8')
  assert.doesNotMatch(wpOpticsCss, /:is\([^)]*::(?:before|after)/)
})

test('vial-core reducedMotion suppresses impulse/spawnDroplet and clears active droplets/bubbles', () => {
  const dom = new JSDOM('<!doctype html><canvas width="96" height="220"></canvas>')
  const canvas = dom.window.document.querySelector('canvas')
  canvas.getContext = () => null
  const vial = mountPhysicalWaterVial(canvas, {
    getState: () => ({ fill: 0.5, streaming: false, isDark: true }),
    reduceMotion: false,
  })
  try {
    vial.spawnDroplet()
    assert.equal(vial.getDebugState().fallingCount, 1)
    vial.setReducedMotion(true)
    assert.equal(vial.getDebugState().fallingCount, 0)
    vial.spawnDroplet()
    vial.impulse(2.0)
    assert.equal(vial.getDebugState().fallingCount, 0)
    assert.equal(vial.getDebugState().waveEnergy, 0)
  } finally {
    vial.dispose()
    dom.window.close()
  }
})
