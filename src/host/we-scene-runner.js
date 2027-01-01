/**
 * Wallpaper Engine offscreen scene runner & WGC Bridge lifecycle manager.
 *
 * Implements:
 * - Zero-dependency minimal RFC 6455 loopback WebSocket client (`127.0.0.1` only)
 * - Strict Wallpaper Engine CLI argument guard (blocks global desktop commands)
 * - Exact `BridgeOptions.cs` CLI flags (`--window-title`, `--port`, `--token`,
 *   `--control-token`, `--fps`, `--width`, `--height`, `--capture`, `--encoder`,
 *   `--parent-pid`, `--wait-ms`, `--bake-dir`)
 * - 4-state lifecycle (`IDLE`, `ACTIVE_STREAMING`, `WARM_STANDBY`, `PAUSED_THROTTLED`)
 * - Hot-switching scenes without respawning the WGC bridge
 * - WGC MP4 baking into managed `rendered-cache` -> `<bakedDir>/<workshopId>.mp4`
 * - Lossless cleanup on Cordis dispose & process exit
 *
 * Zero external dependencies (Node.js built-ins only).
 * License: GPL-3.0-only. Upstream attribution: RMvdesi/obsidian-prism.
 */

import { execFile, spawn } from 'node:child_process'
import crypto from 'node:crypto'
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import { inspectDlcStatus } from './we-dlc.js'
import { buildWeApplyPropertiesArg, splitWePropertyBatches } from './we-properties.js'
import {
  WE_MEDIA_URL_PREFIX,
  WORKSHOP_ID_RE,
  assertNotSymlinkSync,
  hasNonDriveColonPath,
  hasTrailingDotOrSpaceSegment,
  isStrictlyWithinDir,
} from './we-steam.js'

export const SCENE_RUNNER_STATES = Object.freeze({
  IDLE: 'IDLE',
  ACTIVE_STREAMING: 'ACTIVE_STREAMING',
  WARM_STANDBY: 'WARM_STANDBY',
  PAUSED_THROTTLED: 'PAUSED_THROTTLED',
})

export const DEFAULT_SCENE_WINDOW_TITLE = 'DshObsidianPrismScene'
export const DEFAULT_OFFSCREEN_POS = -32000
export const FORBIDDEN_GLOBAL_WE_COMMANDS = new Set(['pause', 'play', 'stop', 'mute', 'unmute'])

const CONTROL_CHAR_RE = /[\x00-\x1f\x7f]/
const WS_GUID = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11'
const MAX_WS_FRAME_BYTES = 16 * 1024 * 1024
const ALLOWED_WE_BASENAMES = new Set(['wallpaper64.exe', 'wallpaper32.exe'])
const ALLOWED_ENCODERS = new Set(['h264_nvenc', 'libx264'])
const ALLOWED_CAPTURE_MODES = new Set(['auto', 'wgc', 'printwindow'])

function clampInt(val, min, max, fallback) {
  const n = Number(val)
  if (!Number.isFinite(n)) return fallback
  return Math.max(min, Math.min(max, Math.round(n)))
}

function isPlainObject(val) {
  return Boolean(val && typeof val === 'object' && !Array.isArray(val))
}

export function sanitizeWindowTitle(rawTitle = DEFAULT_SCENE_WINDOW_TITLE) {
  const title = String(rawTitle ?? DEFAULT_SCENE_WINDOW_TITLE).trim()
  if (!title || title.length > 128 || CONTROL_CHAR_RE.test(title) || /["'`]/.test(title)) {
    throw new Error('Invalid Wallpaper Engine window title')
  }
  return title
}

export function assertValidWeExePath(weExePath, { allowCustomName = false } = {}) {
  if (typeof weExePath !== 'string' || !weExePath.trim() || CONTROL_CHAR_RE.test(weExePath)) {
    throw new Error('Wallpaper Engine executable path is missing')
  }
  const trimmed = weExePath.trim()
  if (hasNonDriveColonPath(trimmed) || hasTrailingDotOrSpaceSegment(trimmed)) {
    throw new Error('Wallpaper Engine executable path is tainted')
  }
  if (!allowCustomName) {
    const base = path.win32.basename(trimmed).toLowerCase()
    if (!ALLOWED_WE_BASENAMES.has(base)) {
      throw new Error(`Disallowed Wallpaper Engine executable: ${base}`)
    }
  }
  return trimmed
}

/**
 * Strictly block global desktop Wallpaper Engine commands (`pause`, `play`,
 * `stop`, `mute`, `unmute`) and enforce targeted offscreen window flags.
 */
export function assertSafeWeArgs(args) {
  if (!Array.isArray(args) || args.length === 0) {
    throw new Error('Wallpaper Engine CLI args must be a non-empty array')
  }
  let controlCmd = ''
  let hasLocation = false
  let hasPlayInWindow = false
  for (let i = 0; i < args.length; i += 1) {
    const token = String(args[i] ?? '')
    if (CONTROL_CHAR_RE.test(token)) {
      throw new Error('Wallpaper Engine CLI arg contains illegal control characters')
    }
    const lower = token.trim().toLowerCase()
    if (FORBIDDEN_GLOBAL_WE_COMMANDS.has(lower)) {
      throw new Error(`Forbidden global Wallpaper Engine command rejected: "${token}"`)
    }
    if (lower === '-control') {
      const next = String(args[i + 1] ?? '').trim()
      if (!next || FORBIDDEN_GLOBAL_WE_COMMANDS.has(next.toLowerCase())) {
        throw new Error(`Forbidden global Wallpaper Engine command rejected: "${next}"`)
      }
      controlCmd = next.toLowerCase()
    } else if (lower === '-location') {
      hasLocation = Boolean(String(args[i + 1] ?? '').trim())
    } else if (lower === '-playinwindow') {
      hasPlayInWindow = Boolean(String(args[i + 1] ?? '').trim())
    }
  }
  if (!controlCmd) throw new Error('Wallpaper Engine CLI invocation must specify -control')
  if (controlCmd === 'openwallpaper' && !hasPlayInWindow) {
    throw new Error('openWallpaper must specify -playInWindow to avoid altering desktop wallpaper')
  }
  if ((controlCmd === 'applyproperties' || controlCmd === 'closewallpaper') && !hasLocation) {
    throw new Error(`${controlCmd} must specify -location to target only the isolated window`)
  }
  return args
}

export function buildWeOpenWallpaperArgs({
  projectJsonPath,
  windowTitle = DEFAULT_SCENE_WINDOW_TITLE,
  width = 1920,
  height = 1080,
} = {}) {
  const filePath = typeof projectJsonPath === 'string' ? projectJsonPath.trim() : ''
  if (!filePath || CONTROL_CHAR_RE.test(filePath) || hasNonDriveColonPath(filePath) || hasTrailingDotOrSpaceSegment(filePath)) {
    throw new Error('projectJsonPath must be a valid local file path')
  }
  const safeW = clampInt(width, 160, 7680, 1920) & ~1
  const safeH = clampInt(height, 90, 4320, 1080) & ~1
  return assertSafeWeArgs([
    '-control', 'openWallpaper',
    '-file', filePath,
    '-playInWindow', sanitizeWindowTitle(windowTitle),
    '-width', String(safeW),
    '-height', String(safeH),
    '-borderless', 'true',
    '-x', String(DEFAULT_OFFSCREEN_POS),
    '-y', String(DEFAULT_OFFSCREEN_POS),
  ])
}

export function buildWeApplyPropertiesArgs({
  windowTitle = DEFAULT_SCENE_WINDOW_TITLE,
  values = {},
  schema = null,
} = {}) {
  const rawArg = buildWeApplyPropertiesArg(values, schema)
  return assertSafeWeArgs([
    '-control', 'applyProperties',
    '-location', sanitizeWindowTitle(windowTitle),
    '-properties', rawArg,
  ])
}

export function buildWeCloseWallpaperArgs({ windowTitle = DEFAULT_SCENE_WINDOW_TITLE } = {}) {
  return assertSafeWeArgs([
    '-control', 'closeWallpaper',
    '-location', sanitizeWindowTitle(windowTitle),
  ])
}

/**
 * Build exact CLI arguments accepted by upstream `tools/wgc-scene-bridge/BridgeOptions.cs`.
 * Note: `--token` and `--control-token` MUST be distinct 48-character hex strings,
 * and `--bake-dir` (when provided) MUST end in `rendered-cache`.
 */
export function buildWgcBridgeArgs({
  windowTitle = DEFAULT_SCENE_WINDOW_TITLE,
  port = 0,
  streamToken,
  controlToken,
  fps = 30,
  width = 1920,
  height = 1080,
  captureMode = 'auto',
  encoder = 'h264_nvenc',
  parentPid = process.pid,
  waitWindowMs = 18000,
  bakeDir = '',
  ffmpegPath = '',
} = {}) {
  const safeTitle = sanitizeWindowTitle(windowTitle)
  const safePort = clampInt(port, 0, 65535, 0)
  const safeFps = clampInt(fps, 1, 120, 30)
  const safeW = clampInt(width, 64, 7680, 1920) & ~1
  const safeH = clampInt(height, 64, 4320, 1080) & ~1
  const safeWait = clampInt(waitWindowMs, 500, 60000, 18000)
  const safeParentPid = clampInt(parentPid, 0, 0x7fffffff, 0)
  const safeCapture = ALLOWED_CAPTURE_MODES.has(String(captureMode || '').toLowerCase())
    ? String(captureMode).toLowerCase()
    : 'auto'
  const safeEncoder = ALLOWED_ENCODERS.has(String(encoder || '')) ? String(encoder) : 'h264_nvenc'

  if (typeof streamToken !== 'string' || !/^[0-9a-f]{48}$/i.test(streamToken)) {
    throw new Error('streamToken must be a 48-character hex string')
  }
  if (typeof controlToken !== 'string' || !/^[0-9a-f]{48}$/i.test(controlToken) || controlToken.toLowerCase() === streamToken.toLowerCase()) {
    throw new Error('controlToken must be a 48-character hex string distinct from streamToken')
  }

  const args = [
    '--window-title', safeTitle,
    '--port', String(safePort),
    '--token', streamToken,
    '--control-token', controlToken,
    '--fps', String(safeFps),
    '--width', String(safeW),
    '--height', String(safeH),
    '--capture', safeCapture,
    '--encoder', safeEncoder,
    '--parent-pid', String(safeParentPid),
    '--wait-ms', String(safeWait),
  ]
  if (typeof bakeDir === 'string' && bakeDir.trim() && !CONTROL_CHAR_RE.test(bakeDir)) {
    args.push('--bake-dir', bakeDir.trim())
  }
  if (typeof ffmpegPath === 'string' && ffmpegPath.trim() && !CONTROL_CHAR_RE.test(ffmpegPath)) {
    args.push('--ffmpeg', ffmpegPath.trim())
  }
  return args
}

// ============================================================================
// Minimal zero-dependency RFC 6455 loopback WebSocket client (`127.0.0.1` only)
// ============================================================================

export function encodeClientWsFrame(opcode, payloadBuf) {
  const payload = Buffer.isBuffer(payloadBuf) ? payloadBuf : Buffer.from(String(payloadBuf || ''), 'utf8')
  const len = payload.length
  const headerLen = len < 126 ? 2 : len <= 0xffff ? 4 : 10
  const out = Buffer.allocUnsafe(headerLen + 4 + len)
  out[0] = 0x80 | (opcode & 0x0f)
  if (len < 126) {
    out[1] = 0x80 | len
  } else if (len <= 0xffff) {
    out[1] = 0x80 | 126
    out.writeUInt16BE(len, 2)
  } else {
    out[1] = 0x80 | 127
    out.writeBigUInt64BE(BigInt(len), 2)
  }
  crypto.randomFillSync(out, headerLen, 4)
  for (let i = 0; i < len; i += 1) {
    out[headerLen + 4 + i] = payload[i] ^ out[headerLen + (i & 3)]
  }
  return out
}

export function connectLoopbackWebSocket(urlStr, handlers = {}, opts = {}) {
  return new Promise((resolve, reject) => {
    let parsed
    try { parsed = new URL(String(urlStr || '')) } catch { reject(new Error('invalid_ws_url')); return }
    const port = Number(parsed.port)
    if (parsed.protocol !== 'ws:' || parsed.hostname !== '127.0.0.1' || !Number.isInteger(port) || port < 1 || port > 65535) {
      reject(new Error('non_loopback_ws_url'))
      return
    }
    const wsKey = crypto.randomBytes(16).toString('base64')
    const expectedAccept = crypto.createHash('sha1').update(`${wsKey}${WS_GUID}`).digest('base64')
    const connectTimeoutMs = clampInt(opts.connectTimeoutMs, 100, 30000, 5000)

    let settled = false
    let closed = false
    let localCloseInitiated = false
    let closeNotified = false
    let socket = null
    let rxBuf = Buffer.alloc(0)
    let fragOpcode = 0
    let fragChunks = []
    let fragBytes = 0

    const req = http.request({
      host: '127.0.0.1',
      port,
      method: 'GET',
      path: `${parsed.pathname || '/'}${parsed.search || ''}`,
      headers: {
        Host: `127.0.0.1:${port}`,
        Upgrade: 'websocket',
        Connection: 'Upgrade',
        'Sec-WebSocket-Key': wsKey,
        'Sec-WebSocket-Version': '13',
        Origin: `http://127.0.0.1:${port}`,
      },
    })

    const timer = setTimeout(() => {
      if (settled) return
      settled = true
      try { req.destroy() } catch { /* ignore */ }
      reject(new Error('ws_connect_timeout'))
    }, connectTimeoutMs)
    timer.unref?.()

    const clearTimer = () => { try { clearTimeout(timer) } catch { /* ignore */ } }

    const notifyCloseOnce = () => {
      if (closeNotified) return
      closeNotified = true
      try { handlers.onClose?.() } catch { /* ignore */ }
    }

    const closeSocket = (code = 1000, { fromLocal = false } = {}) => {
      if (fromLocal) localCloseInitiated = true
      if (closed) return
      closed = true
      rxBuf = Buffer.alloc(0)
      fragOpcode = 0
      fragChunks = []
      fragBytes = 0
      if (socket && !socket.destroyed) {
        const s = socket
        try {
          const p = Buffer.allocUnsafe(2)
          p.writeUInt16BE(code, 0)
          s.end(encodeClientWsFrame(0x8, p))
          const kt = setTimeout(() => { try { s.destroy() } catch { /* ignore */ } }, 150)
          kt.unref?.()
        } catch {
          try { s.destroy() } catch { /* ignore */ }
        }
      }
    }

    const closeSocketAsync = (code = 1000) => new Promise((done) => {
      localCloseInitiated = true
      if (closed || !socket || socket.destroyed) {
        closeSocket(code, { fromLocal: true })
        done()
        return
      }
      const s = socket
      let finished = false
      const settle = () => {
        if (finished) return
        finished = true
        clearTimeout(t)
        done()
      }
      const t = setTimeout(settle, 120)
      t.unref?.()
      s.once('close', settle)
      closeSocket(code, { fromLocal: true })
    })

    const sendRaw = (opcode, data) => {
      if (closed || !socket || socket.destroyed) return false
      try {
        socket.write(encodeClientWsFrame(opcode, data))
        return true
      } catch {
        return false
      }
    }

    const client = {
      send: (data) => sendRaw(0x1, typeof data === 'string' ? data : JSON.stringify(data)),
      sendJson: (obj) => sendRaw(0x1, JSON.stringify(obj)),
      close: (code = 1000) => closeSocket(code, { fromLocal: true }),
      closeAsync: closeSocketAsync,
      isClosed: () => closed,
    }

    const dispatchPayload = (opcode, payload) => {
      if (opcode === 0x1) {
        const text = payload.toString('utf8')
        if (typeof handlers.onMessage === 'function') {
          try { handlers.onMessage(text) } catch { /* ignore */ }
        }
        if (typeof handlers.onJson === 'function') {
          try { handlers.onJson(JSON.parse(text)) } catch { /* ignore */ }
        }
      } else if (opcode === 0x2) {
        try { handlers.onBinary?.(payload) } catch { /* ignore */ }
      } else if (opcode === 0x9) {
        sendRaw(0xA, payload)
      } else if (opcode === 0x8) {
        closeSocket(1000)
      }
    }

    const drainFrames = () => {
      while (!closed && rxBuf.length >= 2) {
        const b0 = rxBuf[0]
        const b1 = rxBuf[1]
        const fin = (b0 & 0x80) !== 0
        const opcode = b0 & 0x0f
        const masked = (b1 & 0x80) !== 0
        let payloadLen = b1 & 0x7f
        let offset = 2
        if (payloadLen === 126) {
          if (rxBuf.length < 4) return
          payloadLen = rxBuf.readUInt16BE(2)
          offset = 4
        } else if (payloadLen === 127) {
          if (rxBuf.length < 10) return
          const bigLen = rxBuf.readBigUInt64BE(2)
          if (bigLen > BigInt(MAX_WS_FRAME_BYTES)) { closeSocket(1009); return }
          payloadLen = Number(bigLen)
          offset = 10
        }
        if (payloadLen > MAX_WS_FRAME_BYTES) { closeSocket(1009); return }
        const maskLen = masked ? 4 : 0
        if (rxBuf.length < offset + maskLen + payloadLen) return

        const maskKey = masked ? rxBuf.subarray(offset, offset + 4) : null
        const payload = Buffer.from(rxBuf.subarray(offset + maskLen, offset + maskLen + payloadLen))
        rxBuf = rxBuf.subarray(offset + maskLen + payloadLen)
        if (masked && payloadLen > 0) {
          for (let i = 0; i < payloadLen; i += 1) payload[i] ^= maskKey[i & 3]
        }

        if (opcode >= 0x8) {
          dispatchPayload(opcode, payload)
          continue
        }
        if (opcode !== 0x0) {
          if (fin) {
            dispatchPayload(opcode, payload)
          } else {
            fragOpcode = opcode
            fragChunks = [payload]
            fragBytes = payload.length
          }
        } else if (fragOpcode !== 0) {
          fragBytes += payload.length
          if (fragBytes > MAX_WS_FRAME_BYTES) { closeSocket(1009); return }
          fragChunks.push(payload)
          if (fin) {
            const full = Buffer.concat(fragChunks, fragBytes)
            const op = fragOpcode
            fragOpcode = 0
            fragChunks = []
            fragBytes = 0
            dispatchPayload(op, full)
          }
        }
      }
      if (!closed && rxBuf.length > MAX_WS_FRAME_BYTES + 14) closeSocket(1009)
    }

    req.on('upgrade', (res, sock, head) => {
      clearTimer()
      const accept = String(res.headers?.['sec-websocket-accept'] || '').trim()
      if (res.statusCode !== 101 || accept !== expectedAccept) {
        try { sock.destroy() } catch { /* ignore */ }
        if (!settled) {
          settled = true
          reject(new Error('ws_handshake_failed'))
        }
        return
      }
      socket = sock
      sock.on('data', (chunk) => {
        if (closed) return
        rxBuf = rxBuf.length ? Buffer.concat([rxBuf, chunk]) : Buffer.from(chunk)
        drainFrames()
      })
      sock.on('error', (err) => {
        if (!closed) {
          closed = true
          try { handlers.onError?.(err) } catch { /* ignore */ }
        }
      })
      sock.on('close', () => {
        closed = true
        if (!localCloseInitiated) {
          notifyCloseOnce()
        }
      })
      if (!settled) {
        settled = true
        try { handlers.onOpen?.(client) } catch { /* ignore */ }
        resolve(client)
      }
      if (head && head.length > 0 && !closed) {
        rxBuf = Buffer.from(head)
        drainFrames()
      }
    })

    req.on('response', (res) => {
      clearTimer()
      res.resume?.()
      if (!settled) {
        settled = true
        reject(new Error(`ws_unexpected_http_${res.statusCode || 0}`))
      }
    })

    req.on('error', (err) => {
      clearTimer()
      if (!settled) {
        settled = true
        reject(err)
      }
    })

    req.end()
  })
}

function drainJsonLines(buffer, onMessage) {
  let remaining = String(buffer || '')
  for (let nl = remaining.indexOf('\n'); nl >= 0; nl = remaining.indexOf('\n')) {
    const line = remaining.slice(0, nl).trim()
    remaining = remaining.slice(nl + 1)
    if (!line || !line.startsWith('{')) continue
    try {
      const parsed = JSON.parse(line)
      if (isPlainObject(parsed)) onMessage(parsed)
    } catch { /* ignore malformed lines */ }
  }
  return remaining
}

function execFilePromise(execFileImpl, file, args, options) {
  return new Promise((resolve, reject) => {
    try {
      execFileImpl(file, args, options, (err, stdout, stderr) => {
        if (err) {
          err.stdout = stdout
          err.stderr = stderr
          reject(err)
          return
        }
        resolve({ stdout: String(stdout ?? ''), stderr: String(stderr ?? '') })
      })
    } catch (err) {
      reject(err)
    }
  })
}

function waitChildExit(child, timeoutMs) {
  if (!child || typeof child.once !== 'function' || typeof child.exitCode === 'number' || typeof child.signalCode === 'string') {
    return Promise.resolve(true)
  }
  return new Promise((resolve) => {
    let done = false
    const finish = (exited) => {
      if (done) return
      done = true
      clearTimeout(timer)
      child.removeListener?.('exit', onExit)
      child.removeListener?.('close', onExit)
      resolve(exited)
    }
    const onExit = () => finish(true)
    const timer = setTimeout(() => finish(false), Math.max(0, timeoutMs))
    timer.unref?.()
    child.once('exit', onExit)
    child.once('close', onExit)
  })
}

function killChildSafe(child, signal = 'SIGTERM') {
  if (!child) return
  try {
    child.kill?.(signal)
  } catch {
    try { child.kill?.() } catch { /* ignore */ }
  }
}

/**
 * Create the Wallpaper Engine Scene Runner (4-state lifecycle, hot-switch,
 * WGC control WS, MP4 baking, and lossless cleanup on dispose/exit).
 */
export function createWeSceneRunner(opts = {}) {
  const platform = opts.platform ?? process.platform
  const spawnImpl = typeof opts.spawnImpl === 'function' ? opts.spawnImpl : spawn
  const execFileImpl = typeof opts.execFileImpl === 'function' ? opts.execFileImpl : execFile
  const wsConnectImpl = typeof opts.wsConnectImpl === 'function' ? opts.wsConnectImpl : connectLoopbackWebSocket
  const inspectDlcImpl = typeof opts.inspectDlcImpl === 'function' ? opts.inspectDlcImpl : inspectDlcStatus
  const allowCustomWeExeName = opts.allowCustomWeExeName === true
  const defaultTitle = sanitizeWindowTitle(opts.windowTitle || DEFAULT_SCENE_WINDOW_TITLE)
  const readyTimeoutMs = clampInt(opts.readyTimeoutMs, 200, 60000, 20000)
  const waitWindowMs = clampInt(opts.waitWindowMs, 500, 60000, 18000)
  const stopGraceMs = clampInt(opts.stopGraceMs, 50, 5000, 500)
  const standbyTimeoutMs = clampInt(opts.standbyTimeoutMs, 1000, 300000, 45000)
  const dlcDir = opts.dlcDir || ''
  const defaultBakedDir = opts.bakedDir || ''
  const logger = opts.logger || null

  let opQueue = Promise.resolve()
  let state = SCENE_RUNNER_STATES.IDLE
  let activeBridge = null
  let activeStartCancel = null
  let activeBakeCancel = null
  let switchSeq = 0
  let disposed = false
  let standbyTimer = null
  let watchdogBound = false
  const pendingTimers = new Set()

  const runSerialized = (fn) => {
    const next = opQueue.then(fn, fn)
    opQueue = next.then(() => undefined, () => undefined)
    return next
  }

  let standbyGen = 0
  let bakeInProgress = false
  const clearAllTimers = () => {
    standbyGen += 1
    if (standbyTimer) {
      try { clearTimeout(standbyTimer) } catch { /* ignore */ }
      standbyTimer = null
    }
    for (const t of pendingTimers) {
      try { clearTimeout(t) } catch { /* ignore */ }
    }
    pendingTimers.clear()
  }

  const onProcessExit = () => {
    clearAllTimers()
    if (activeBridge && !activeBridge.exited) {
      activeBridge.exited = true
      killChildSafe(activeBridge.child, 'SIGKILL')
      activeBridge = null
    }
    state = SCENE_RUNNER_STATES.IDLE
  }

  // Registering a SIGINT/SIGTERM listener disables Node's default "terminate" behaviour, so after
  // killing the bridge re-raise the signal unless the host installed its own handler.
  const reraiseSignal = (sig) => {
    unbindWatchdog()
    onProcessExit()
    try {
      if (process.listenerCount(sig) === 0) process.kill(process.pid, sig)
    } catch { /* ignore */ }
  }
  const onProcessSigint = () => reraiseSignal('SIGINT')
  const onProcessSigterm = () => reraiseSignal('SIGTERM')

  const bindWatchdog = () => {
    if (watchdogBound || disposed) return
    watchdogBound = true
    process.once('exit', onProcessExit)
    process.once('SIGINT', onProcessSigint)
    process.once('SIGTERM', onProcessSigterm)
  }

  const unbindWatchdog = () => {
    if (!watchdogBound) return
    watchdogBound = false
    try { process.removeListener('exit', onProcessExit) } catch { /* ignore */ }
    try { process.removeListener('SIGINT', onProcessSigint) } catch { /* ignore */ }
    try { process.removeListener('SIGTERM', onProcessSigterm) } catch { /* ignore */ }
  }

  const formatActiveScene = () => {
    if (!activeBridge || activeBridge.exited) return null
    return {
      workshopId: activeBridge.workshopId,
      title: activeBridge.title,
      port: activeBridge.port,
      streamToken: activeBridge.streamToken,
      width: activeBridge.width,
      height: activeBridge.height,
      fps: activeBridge.fps,
      state,
      previewUrl: activeBridge.previewUrl || null,
    }
  }

  async function runWeCli(weExePath, args, timeoutMs = 8000) {
    const safeExe = assertValidWeExePath(weExePath, { allowCustomName: allowCustomWeExeName })
    assertSafeWeArgs(args)
    const hasRaw = args.some((a) => String(a).startsWith('RAW~(') && String(a).endsWith(')~END'))
    const useVerbatim = platform === 'win32' && hasRaw
    const finalArgs = useVerbatim
      ? args.map((a) => (!String(a).startsWith('RAW~(') && /\s/.test(String(a)) ? `"${a}"` : a))
      : args
    return execFilePromise(execFileImpl, safeExe, finalArgs, {
      encoding: 'utf8',
      windowsHide: true,
      timeout: timeoutMs,
      maxBuffer: 2 * 1024 * 1024,
      ...(useVerbatim ? { windowsVerbatimArguments: true } : {}),
    })
  }

  async function sendControl(bridge, payload, timeoutMs = 400) {
    if (!bridge || bridge.exited) return false
    // Prefer authenticated loopback WebSocket `/control?token=<controlToken>` when listening
    if (bridge.port > 0 && bridge.controlToken) {
      try {
        const wsUrl = `ws://127.0.0.1:${bridge.port}/control?token=${encodeURIComponent(bridge.controlToken)}`
        const ws = await wsConnectImpl(wsUrl, {}, { connectTimeoutMs: timeoutMs, control: true })
        const ok = ws?.sendJson ? ws.sendJson(payload) !== false : (ws?.send ? (ws.send(JSON.stringify(payload)), true) : false)
        try {
          if (typeof ws?.closeAsync === 'function') await ws.closeAsync(1000)
          else ws?.close?.(1000)
        } catch { /* ignore */ }
        if (ok) return true
      } catch {
        // Fallback to stdin JSON line below
      }
    }
    const stdin = bridge.child?.stdin
    if (stdin && typeof stdin.write === 'function' && !stdin.destroyed) {
      try {
        stdin.write(`${JSON.stringify(payload)}\n`)
        return true
      } catch {
        return false
      }
    }
    return false
  }

  async function closeWeWindowSafe(windowTitle, weExePath) {
    if (!weExePath) return
    try {
      const args = buildWeCloseWallpaperArgs({ windowTitle })
      await runWeCli(weExePath, args, 2500)
    } catch { /* ignore best-effort cleanup */ }
  }

  async function applyPropsUnlocked({ weExePath, windowTitle, values, schema }) {
    if (!weExePath || !isPlainObject(values) || Object.keys(values).length === 0) return false
    const rawArg = buildWeApplyPropertiesArg(values, schema)
    if (rawArg.length <= 1000) {
      const args = buildWeApplyPropertiesArgs({ windowTitle, values, schema })
      await runWeCli(weExePath, args, 8000)
      return true
    }
    const batches = splitWePropertyBatches(values, schema, 1000)
    for (const batch of batches) {
      const args = buildWeApplyPropertiesArgs({ windowTitle, values: batch, schema: null })
      await runWeCli(weExePath, args, 8000)
    }
    return batches.length > 0
  }

  async function stopUnlocked({ closeWeWindow = true } = {}) {
    clearAllTimers()
    if (activeStartCancel) {
      try { activeStartCancel() } catch { /* ignore */ }
      activeStartCancel = null
    }
    if (activeBakeCancel) {
      try { activeBakeCancel('stopped') } catch { /* ignore */ }
      activeBakeCancel = null
    }

    const prev = activeBridge
    activeBridge = null
    state = SCENE_RUNNER_STATES.IDLE

    if (prev) {
      try { prev.cleanupListeners?.() } catch { /* ignore */ }
      if (!prev.exited) {
        await sendControl(prev, { type: 'shutdown' }, Math.min(300, stopGraceMs))
        try {
          if (prev.child?.stdin && !prev.child.stdin.destroyed) prev.child.stdin.end()
        } catch { /* ignore */ }
        const exitedGracefully = await waitChildExit(prev.child, stopGraceMs)
        if (!exitedGracefully) {
          killChildSafe(prev.child, 'SIGTERM')
          const exitedTerm = await waitChildExit(prev.child, Math.max(250, stopGraceMs))
          if (!exitedTerm) {
            killChildSafe(prev.child, 'SIGKILL')
            await waitChildExit(prev.child, 250)
          }
        }
        prev.exited = true
      }
      if (closeWeWindow) {
        await closeWeWindowSafe(prev.windowTitle, prev.weExePath)
      }
    }

    return { ok: true, activeScene: null }
  }

  function waitBridgeReady(child, onListening) {
    return new Promise((resolve) => {
      let settled = false
      let stdoutBuf = ''
      let stderrTail = ''
      let listeningFired = false

      const fireListening = () => {
        if (listeningFired) return Promise.resolve()
        listeningFired = true
        return Promise.resolve().then(() => onListening?.())
      }

      const finish = (res) => {
        if (settled) return
        settled = true
        clearTimeout(timer)
        if (activeStartCancel === cancel) activeStartCancel = null
        child?.stdout?.removeListener?.('data', onStdout)
        child?.stderr?.removeListener?.('data', onStderr)
        child?.removeListener?.('error', onError)
        child?.removeListener?.('exit', onExit)
        child?.removeListener?.('close', onExit)
        resolve(res)
      }

      const cancel = () => finish({ ok: false, code: 'scene_start_cancelled', error: 'Scene start cancelled' })
      activeStartCancel = cancel

      const handleMsg = (msg) => {
        if (settled) return
        if (msg.event === 'listening') {
          void fireListening().catch(() => {})
        } else if (msg.event === 'ready') {
          const port = Number(msg.port)
          if (!Number.isInteger(port) || port < 1 || port > 65535) {
            finish({ ok: false, code: 'wgc_invalid_port', error: 'WGC bridge reported invalid port' })
            return
          }
          fireListening().then(
            () => finish({ ok: true, port, readyMsg: msg }),
            (err) => finish({ ok: false, code: 'we_open_failed', error: String(err?.message || err) }),
          )
        } else if (msg.event === 'error') {
          finish({
            ok: false,
            code: typeof msg.code === 'string' && msg.code ? msg.code : 'wgc_bridge_error',
            error: typeof msg.message === 'string' && msg.message ? msg.message : 'WGC bridge error',
          })
        }
      }

      const onStdout = (chunk) => {
        stdoutBuf = drainJsonLines(stdoutBuf + String(chunk || ''), handleMsg)
      }
      const onStderr = (chunk) => {
        stderrTail = (stderrTail + String(chunk || '')).slice(-1024)
      }
      const onError = (err) => finish({ ok: false, code: 'wgc_spawn_error', error: String(err?.message || err) })
      const onExit = (code, signal) => {
        if (stdoutBuf.trim()) drainJsonLines(`${stdoutBuf}\n`, handleMsg)
        if (!settled) {
          finish({
            ok: false,
            code: 'wgc_premature_exit',
            error: `WGC bridge exited before ready (code=${code ?? 'null'}, signal=${signal ?? 'none'})${stderrTail.trim() ? `: ${stderrTail.trim()}` : ''}`,
          })
        }
      }

      const timer = setTimeout(() => {
        finish({ ok: false, code: 'wgc_ready_timeout', error: `WGC bridge timed out after ${readyTimeoutMs}ms` })
      }, readyTimeoutMs)
      timer.unref?.()

      child?.stdout?.on?.('data', onStdout)
      child?.stderr?.on?.('data', onStderr)
      child?.on?.('error', onError)
      child?.on?.('exit', onExit)
      child?.on?.('close', onExit)
    })
  }

  function waitSwitchAck(bridge, seq, timeoutMs = 4500) {
    if (!bridge?.supportsSwitchAck) return Promise.resolve({ ok: true })
    if (bridge.exited) return Promise.resolve({ ok: false, error: 'wgc_bridge_exited' })
    return new Promise((resolve) => {
      let done = false
      const finish = (res) => {
        if (done) return
        done = true
        clearTimeout(timer)
        bridge.switchWaiters.delete(seq)
        resolve(res)
      }
      const timer = setTimeout(() => finish({ ok: false, error: 'wgc_rebind_timeout' }), timeoutMs)
      timer.unref?.()
      bridge.switchWaiters.set(seq, finish)
    })
  }

  async function startUnlocked(params = {}) {
    if (disposed) return { ok: false, code: 'runner_disposed', error: 'Scene runner has been disposed' }
    if (platform !== 'win32') {
      return { ok: false, code: 'unsupported_platform', error: 'Wallpaper Engine live scene streaming is only supported on Windows' }
    }

    const workshopId = String(params.workshopId ?? '').trim()
    if (!WORKSHOP_ID_RE.test(workshopId)) {
      return { ok: false, code: 'invalid_workshop_id', error: 'Invalid Steam Workshop ID' }
    }

    const width = clampInt(params.width, 160, 7680, 1920) & ~1
    const height = clampInt(params.height, 90, 4320, 1080) & ~1
    const fps = clampInt(params.fps, 1, 120, 30)
    const title = typeof params.title === 'string' && params.title.trim() ? params.title.trim().slice(0, 160) : `Workshop #${workshopId}`
    const previewUrl = typeof params.previewUrl === 'string' && params.previewUrl.trim() ? params.previewUrl.trim() : null
    const projectJsonPath = typeof params.projectJsonPath === 'string' ? params.projectJsonPath.trim() : ''

    let weExePath
    try {
      weExePath = assertValidWeExePath(params.weExePath, { allowCustomName: allowCustomWeExeName })
    } catch (err) {
      return { ok: false, code: 'we_not_found', error: String(err?.message || err) }
    }

    if (!projectJsonPath || CONTROL_CHAR_RE.test(projectJsonPath) || hasNonDriveColonPath(projectJsonPath) || hasTrailingDotOrSpaceSegment(projectJsonPath)) {
      return { ok: false, code: 'invalid_project_json', error: 'Invalid project.json path' }
    }

    // Check hot-switch compatibility on existing live WGC bridge
    if (
      activeBridge
      && !activeBridge.exited
      && activeBridge.width === width
      && activeBridge.height === height
      && activeBridge.fps === fps
    ) {
      clearAllTimers()
      const bridge = activeBridge
      const sameWorkshop = bridge.workshopId === workshopId
      const wasInactive = state === SCENE_RUNNER_STATES.WARM_STANDBY || state === SCENE_RUNNER_STATES.PAUSED_THROTTLED

      if (sameWorkshop && !wasInactive) {
        bridge.title = title
        bridge.previewUrl = previewUrl
        if (isPlainObject(params.properties) && Object.keys(params.properties).length > 0) {
          await applyPropsUnlocked({ weExePath, windowTitle: bridge.windowTitle, values: params.properties, schema: params.schema }).catch(() => {})
        }
        return { ok: true, activeScene: formatActiveScene(), reused: true }
      }

      if (!sameWorkshop && activeBakeCancel) {
        try { activeBakeCancel('scene_switched') } catch { /* ignore */ }
      }

      switchSeq += 1
      bridge.switchSeq = switchSeq
      const prepOk = await sendControl(bridge, {
        type: 'prepare_switch',
        switchSeq,
        workshopId,
        previewUrl: previewUrl || '',
        windowTitle: bridge.windowTitle,
      })
      if (!prepOk) {
        // Fall through to clean restart if hot-switch control failed
        await stopUnlocked({ closeWeWindow: true })
      } else {
        if (!sameWorkshop) {
          try {
            const openArgs = buildWeOpenWallpaperArgs({
              projectJsonPath,
              windowTitle: bridge.windowTitle,
              width,
              height,
            })
            await runWeCli(weExePath, openArgs, 8000)
          } catch (err) {
            return { ok: false, code: 'we_open_failed', error: String(err?.message || err) }
          }
        }
        const ackPromise = waitSwitchAck(bridge, switchSeq, 4500)
        const rebindOk = await sendControl(bridge, {
          type: 'rebind',
          switchSeq,
          workshopId,
          previewUrl: previewUrl || '',
          windowTitle: bridge.windowTitle,
        })
        if (!rebindOk) {
          return { ok: false, code: 'wgc_rebind_failed', error: 'Failed to send rebind command' }
        }
        const ack = await ackPromise
        if (!ack.ok) {
          return { ok: false, code: 'wgc_rebind_failed', error: ack.error || 'WGC rebind failed' }
        }
        if (wasInactive) {
          await sendControl(bridge, { type: 'resume', switchSeq })
        }
        bridge.workshopId = workshopId
        bridge.title = title
        bridge.previewUrl = previewUrl
        bridge.weExePath = weExePath
        state = SCENE_RUNNER_STATES.ACTIVE_STREAMING

        if (isPlainObject(params.properties) && Object.keys(params.properties).length > 0) {
          await applyPropsUnlocked({ weExePath, windowTitle: bridge.windowTitle, values: params.properties, schema: params.schema }).catch(() => {})
        }
        return { ok: true, activeScene: formatActiveScene(), reused: true }
      }
    }

    // Cold start: stop any existing bridge first
    if (activeBridge) {
      await stopUnlocked({ closeWeWindow: true })
    }

    // Verify installed DLC and SHA-256 of bridge binary
    const dlcStatus = inspectDlcImpl(params.dlcDir || dlcDir)
    if (!dlcStatus?.installed || !dlcStatus?.valid || !dlcStatus?.bridgeExePath) {
      return {
        ok: false,
        code: 'dlc_not_ready',
        error: dlcStatus?.installed ? 'WGC bridge DLC failed integrity verification' : 'Wallpaper Scene Engine DLC is not installed',
      }
    }

    const bridgeExePath = dlcStatus.bridgeExePath
    const resolvedDlcDir = dlcStatus.dir || params.dlcDir || dlcDir
    // BakeRecorder.cs requires `--bake-dir` basename to be literally `rendered-cache`
    const bridgeBakeDir = resolvedDlcDir ? path.join(resolvedDlcDir, 'rendered-cache') : ''

    const streamToken = crypto.randomBytes(24).toString('hex')
    let controlToken = crypto.randomBytes(24).toString('hex')
    while (controlToken === streamToken) controlToken = crypto.randomBytes(24).toString('hex')

    const spawnArgs = buildWgcBridgeArgs({
      windowTitle: defaultTitle,
      port: 0,
      streamToken,
      controlToken,
      fps,
      width,
      height,
      captureMode: params.captureMode || 'auto',
      encoder: params.encoder || 'h264_nvenc',
      parentPid: process.pid,
      waitWindowMs,
      bakeDir: bridgeBakeDir,
      ffmpegPath: params.ffmpegPath || '',
    })

    let child
    try {
      child = spawnImpl(bridgeExePath, spawnArgs, {
        stdio: ['pipe', 'pipe', 'pipe'],
        windowsHide: true,
      })
    } catch (err) {
      return { ok: false, code: 'wgc_spawn_failed', error: String(err?.message || err) }
    }

    let openWePromise = null
    const triggerOpenWe = () => {
      if (!openWePromise) {
        const openArgs = buildWeOpenWallpaperArgs({
          projectJsonPath,
          windowTitle: defaultTitle,
          width,
          height,
        })
        openWePromise = runWeCli(weExePath, openArgs, 8000)
      }
      return openWePromise
    }

    const handshake = await waitBridgeReady(child, triggerOpenWe)
    if (openWePromise) {
      try {
        await openWePromise
      } catch (err) {
        killChildSafe(child, 'SIGKILL')
        await closeWeWindowSafe(defaultTitle, weExePath)
        return { ok: false, code: 'we_open_failed', error: String(err?.message || err) }
      }
    }

    if (!handshake.ok || disposed) {
      killChildSafe(child, 'SIGTERM')
      await waitChildExit(child, 300)
      killChildSafe(child, 'SIGKILL')
      await closeWeWindowSafe(defaultTitle, weExePath)
      return {
        ok: false,
        code: handshake.code || 'wgc_start_failed',
        error: handshake.error || 'WGC bridge failed to start',
      }
    }

    switchSeq += 1
    const caps = Array.isArray(handshake.readyMsg?.capabilities) ? handshake.readyMsg.capabilities : []
    const bridge = {
      workshopId,
      title,
      previewUrl,
      weExePath,
      bridgeExePath,
      bakeStagingDir: bridgeBakeDir,
      windowTitle: defaultTitle,
      port: handshake.port,
      streamToken,
      controlToken,
      width,
      height,
      fps: clampInt(handshake.readyMsg?.fps, 1, 120, fps),
      switchSeq,
      supportsSwitchAck: caps.includes('switch_ack'),
      switchWaiters: new Map(),
      child,
      exited: false,
      cleanupListeners: null,
    }

    const markBridgeDead = (reason, terminateChild = false) => {
      if (bridge.exited) return
      bridge.exited = true
      bridge.cleanupListeners?.()
      if (activeBakeCancel) {
        try { activeBakeCancel(reason) } catch { /* ignore */ }
      }
      if (activeBridge === bridge) {
        activeBridge = null
        state = SCENE_RUNNER_STATES.IDLE
      }
      if (terminateChild) {
        killChildSafe(child, 'SIGTERM')
      }
    }

    let eventBuf = ''
    const onStdoutEvent = (chunk) => {
      eventBuf = drainJsonLines(eventBuf + String(chunk || ''), (msg) => {
        if (msg.event === 'scene_switched' && Number.isFinite(Number(msg.switchSeq))) {
          const waiter = bridge.switchWaiters.get(Number(msg.switchSeq))
          if (waiter) {
            bridge.switchWaiters.delete(Number(msg.switchSeq))
            waiter({ ok: msg.ok === true, error: typeof msg.error === 'string' ? msg.error : '' })
          }
        } else if (msg.event === 'target_closed') {
          markBridgeDead('target_closed', true)
        }
      })
    }

    const onChildExit = () => {
      markBridgeDead('wgc_bridge_exited', false)
    }

    bridge.cleanupListeners = () => {
      child?.stdout?.removeListener?.('data', onStdoutEvent)
      child?.removeListener?.('exit', onChildExit)
      child?.removeListener?.('close', onChildExit)
      for (const [, waiter] of bridge.switchWaiters.entries()) {
        try { waiter({ ok: false, error: 'wgc_bridge_exited' }) } catch { /* ignore */ }
      }
      bridge.switchWaiters.clear()
    }

    child?.stdout?.on?.('data', onStdoutEvent)
    child?.once?.('exit', onChildExit)
    child?.once?.('close', onChildExit)

    activeBridge = bridge
    state = SCENE_RUNNER_STATES.ACTIVE_STREAMING
    bindWatchdog()

    if (isPlainObject(params.properties) && Object.keys(params.properties).length > 0) {
      await applyPropsUnlocked({ weExePath, windowTitle: defaultTitle, values: params.properties, schema: params.schema }).catch((err) => {
        logger?.debug?.('[dsh-obsidian-prism] initial applyProperties skipped:', err?.message ?? err)
      })
    }

    return { ok: true, activeScene: formatActiveScene(), reused: false }
  }

  return {
    start: (params = {}) => runSerialized(() => startUnlocked(params)),

    stop: (stopOpts = {}) => {
      if (activeStartCancel) {
        try { activeStartCancel() } catch { /* ignore */ }
        activeStartCancel = null
      }
      if (activeBakeCancel) {
        try { activeBakeCancel('stopped') } catch { /* ignore */ }
        activeBakeCancel = null
      }
      return runSerialized(() => stopUnlocked(stopOpts))
    },

    pause: () => runSerialized(async () => {
      if (!activeBridge || activeBridge.exited) {
        return { ok: false, code: 'no_active_scene', error: 'No active scene running', activeScene: null }
      }
      await sendControl(activeBridge, { type: 'pause', switchSeq: activeBridge.switchSeq })
      state = SCENE_RUNNER_STATES.PAUSED_THROTTLED
      return { ok: true, activeScene: formatActiveScene() }
    }),

    resume: () => runSerialized(async () => {
      if (!activeBridge || activeBridge.exited) {
        return { ok: false, code: 'no_active_scene', error: 'No active scene running', activeScene: null }
      }
      clearAllTimers()
      await sendControl(activeBridge, { type: 'resume', switchSeq: activeBridge.switchSeq })
      state = SCENE_RUNNER_STATES.ACTIVE_STREAMING
      return { ok: true, activeScene: formatActiveScene() }
    }),

    standby: ({ reason = 'idle', timeoutMs = standbyTimeoutMs } = {}) => runSerialized(async () => {
      if (!activeBridge || activeBridge.exited) {
        return { ok: false, code: 'no_active_scene', error: 'No active scene running', activeScene: null }
      }
      clearAllTimers()
      await sendControl(activeBridge, { type: 'standby', pause: true, reason, switchSeq: activeBridge.switchSeq })
      state = SCENE_RUNNER_STATES.WARM_STANDBY
      const ms = clampInt(timeoutMs, 1000, 300000, standbyTimeoutMs)
      const gen = standbyGen
      standbyTimer = setTimeout(() => {
        standbyTimer = null
        if (!disposed && state === SCENE_RUNNER_STATES.WARM_STANDBY && gen === standbyGen) {
          void runSerialized(() => {
            if (!disposed && state === SCENE_RUNNER_STATES.WARM_STANDBY && gen === standbyGen) {
              return stopUnlocked({ closeWeWindow: true })
            }
            return { ok: true, activeScene: formatActiveScene() }
          })
        }
      }, ms)
      standbyTimer.unref?.()
      return { ok: true, activeScene: formatActiveScene() }
    }),

    throttle: (fps) => runSerialized(async () => {
      if (!activeBridge || activeBridge.exited) {
        return { ok: false, code: 'no_active_scene', error: 'No active scene running', activeScene: null }
      }
      const targetFps = clampInt(fps, 0, 120, activeBridge.fps)
      await sendControl(activeBridge, { type: 'throttle', fps: targetFps, switchSeq: activeBridge.switchSeq })
      state = targetFps <= 0 || targetFps < activeBridge.fps
        ? SCENE_RUNNER_STATES.PAUSED_THROTTLED
        : SCENE_RUNNER_STATES.ACTIVE_STREAMING
      return { ok: true, activeScene: formatActiveScene() }
    }),

    applyProperties: ({ workshopId, values, schema, weExePath } = {}) => runSerialized(async () => {
      if (!activeBridge || activeBridge.exited) return { ok: false, appliedLive: false }
      if (workshopId && String(workshopId) !== activeBridge.workshopId) return { ok: false, appliedLive: false }
      const exe = weExePath || activeBridge.weExePath
      try {
        const applied = await applyPropsUnlocked({
          weExePath: exe,
          windowTitle: activeBridge.windowTitle,
          values,
          schema,
        })
        return { ok: true, appliedLive: applied }
      } catch (err) {
        return { ok: false, appliedLive: false, error: String(err?.message || err) }
      }
    }),

    bake: async (params = {}) => {
      const workshopId = String(params.workshopId ?? '').trim()
      if (!WORKSHOP_ID_RE.test(workshopId)) {
        return { ok: false, code: 'invalid_workshop_id', error: 'Invalid Steam Workshop ID' }
      }
      const durationSec = clampInt(params.durationSec, 1, 120, 15)
      const bakedDir = path.resolve(params.bakedDir || defaultBakedDir)
      if (hasNonDriveColonPath(bakedDir) || hasTrailingDotOrSpaceSegment(bakedDir)) {
        return { ok: false, code: 'invalid_baked_dir', error: 'Invalid baked output directory' }
      }
      if (bakeInProgress) {
        return { ok: false, code: 'bake_in_progress', error: 'A scene bake is already in progress' }
      }
      bakeInProgress = true
      try {
      // Ensure the requested scene is active and streaming before baking
      const prep = await runSerialized(async () => {
        if (disposed) return { ok: false, code: 'runner_disposed', error: 'Scene runner has been disposed' }
        if (!activeBridge || activeBridge.exited || activeBridge.workshopId !== workshopId) {
          const started = await startUnlocked(params)
          if (!started.ok) return started
        } else if (state !== SCENE_RUNNER_STATES.ACTIVE_STREAMING) {
          await sendControl(activeBridge, { type: 'resume', switchSeq: activeBridge.switchSeq })
          state = SCENE_RUNNER_STATES.ACTIVE_STREAMING
        }
        return { ok: true, bridge: activeBridge }
      })
      if (!prep.ok || !prep.bridge) return prep

      const bridge = prep.bridge
      const stagingDir = bridge.bakeStagingDir || path.join(path.dirname(bakedDir), 'rendered-cache')
      fs.mkdirSync(stagingDir, { recursive: true, mode: 0o700 })
      assertNotSymlinkSync(stagingDir, 'bake staging dir')
      fs.mkdirSync(bakedDir, { recursive: true, mode: 0o700 })
      assertNotSymlinkSync(bakedDir, 'baked output dir')

      const stagingOut = path.join(stagingDir, `${workshopId}.mp4`)
      const finalOut = path.join(bakedDir, `${workshopId}.mp4`)
      if (!isStrictlyWithinDir(stagingOut, stagingDir) || !isStrictlyWithinDir(finalOut, bakedDir)) {
        return { ok: false, code: 'invalid_output_path', error: 'Output path escapes allowed directory' }
      }

      const requestId = crypto.randomUUID()
      const bakeTimeoutMs = clampInt(params.timeoutMs, 1000, 600000, Math.max(30000, (durationSec + 30) * 1000))

      const wsResult = await new Promise((resolve) => {
        let settled = false
        let wsClient = null
        const finish = (res) => {
          if (settled) return
          settled = true
          clearTimeout(timer)
          if (activeBakeCancel === cancel) activeBakeCancel = null
          try { wsClient?.close?.(1000) } catch { /* ignore */ }
          resolve(res)
        }
        const cancel = (reason = 'bake_cancelled') => {
          try { wsClient?.sendJson?.({ type: 'cancel_bake', requestId }) } catch { /* ignore */ }
          finish({ ok: false, code: 'bake_cancelled', error: String(reason) })
        }
        activeBakeCancel = cancel
        const timer = setTimeout(() => cancel('bake_timeout'), bakeTimeoutMs)
        timer.unref?.()

        const handleJson = (msg) => {
          if (!isPlainObject(msg) || settled) return
          if (msg.requestId && msg.requestId !== requestId) return
          if (msg.type === 'bake_done') {
            if (msg.ok === true) {
              finish({
                ok: true,
                outputPath: typeof msg.outputPath === 'string' && msg.outputPath.trim() ? msg.outputPath.trim() : stagingOut,
                bytes: Number.isFinite(Number(msg.bytes)) ? Number(msg.bytes) : 0,
              })
            } else {
              finish({ ok: false, code: 'bake_failed', error: String(msg.error || 'WGC bake failed') })
            }
          }
        }

        const wsUrl = `ws://127.0.0.1:${bridge.port}/control?token=${encodeURIComponent(bridge.controlToken)}`
        wsConnectImpl(wsUrl, {
          onJson: handleJson,
          onError: (err) => finish({ ok: false, code: 'ws_error', error: String(err?.message || err) }),
          onClose: () => finish({ ok: false, code: 'ws_closed', error: 'Control WebSocket closed before bake completed' }),
        }, { connectTimeoutMs: Math.min(5000, bakeTimeoutMs), control: true }).then((ws) => {
          wsClient = ws
          if (settled) {
            try { ws?.close?.(1000) } catch { /* ignore */ }
            return
          }
          const sent = ws?.sendJson
            ? ws.sendJson({ type: 'bake', requestId, outputPath: stagingOut, durationSec })
            : false
          if (sent === false) finish({ ok: false, code: 'ws_send_failed', error: 'Failed to send bake command' })
        }).catch((err) => {
          finish({ ok: false, code: 'ws_connect_failed', error: String(err?.message || err) })
        })
      })

      if (!wsResult.ok) return wsResult

      // Copy/move baked MP4 atomically into managed `<bakedDir>/<workshopId>.mp4`
      try {
        const srcPath = path.resolve(wsResult.outputPath || stagingOut)
        if (!isStrictlyWithinDir(srcPath, stagingDir) && !isStrictlyWithinDir(srcPath, bakedDir)) {
          return { ok: false, code: 'bake_output_untrusted', error: 'Bake output path outside staging directory' }
        }
        const st = assertNotSymlinkSync(srcPath, 'baked staging file')
        if (!st || !st.isFile() || st.size <= 0) {
          return { ok: false, code: 'bake_output_missing', error: 'Baked MP4 file was not produced' }
        }
        if (srcPath !== finalOut) {
          assertNotSymlinkSync(finalOut, 'final baked file')
          const tmpFinal = path.join(bakedDir, `.${workshopId}.${process.pid}.${crypto.randomBytes(4).toString('hex')}.tmp`)
          try {
            fs.copyFileSync(srcPath, tmpFinal)
            try {
              fs.renameSync(tmpFinal, finalOut)
            } catch (err) {
              if (process.platform === 'win32' && ['EBUSY', 'EPERM', 'EACCES', 'EEXIST'].includes(err?.code)) {
                fs.copyFileSync(tmpFinal, finalOut)
                try { fs.unlinkSync(tmpFinal) } catch { /* ignore */ }
              } else {
                throw err
              }
            }
          } finally {
            try { if (fs.existsSync(tmpFinal)) fs.unlinkSync(tmpFinal) } catch { /* ignore */ }
          }
          try { fs.unlinkSync(srcPath) } catch { /* ignore */ }
        }
      } catch (err) {
        return { ok: false, code: 'bake_commit_failed', error: String(err?.message || err) }
      }

      return {
        ok: true,
        workshopId,
        bakedUrl: `${WE_MEDIA_URL_PREFIX}/${workshopId}/baked`,
      }
      } finally {
        bakeInProgress = false
      }
    },

    getActiveScene: formatActiveScene,

    getState: () => ({
      state,
      disposed,
      activeScene: formatActiveScene(),
    }),

    dispose: () => {
      disposed = true
      unbindWatchdog()
      clearAllTimers()
      if (activeStartCancel) {
        try { activeStartCancel() } catch { /* ignore */ }
        activeStartCancel = null
      }
      if (activeBakeCancel) {
        try { activeBakeCancel('disposed') } catch { /* ignore */ }
        activeBakeCancel = null
      }
      return runSerialized(() => stopUnlocked({ closeWeWindow: true }))
    },
  }
}
